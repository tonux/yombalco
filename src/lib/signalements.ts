import { randomInt } from "node:crypto";
import {
  ALPHABET,
  LONGUEUR,
  PREFIXE,
  STATUT_DEFAUT,
  estStatut,
  type Avancement,
} from "@/lib/suivi";

/**
 * L'envoi d'un signalement au CMS (Directus).
 *
 * Côté serveur uniquement : le jeton d'écriture ne doit jamais partir dans le
 * navigateur. Le formulaire passe par la route `/api/signalement`, qui appelle
 * ce module — il n'y a pas d'appel direct du client au CMS.
 */

const CMS = (
  process.env.DIRECTUS_URL || "https://cms.communautesenegalaise.com"
).replace(/\/+$/, "");

const COLLECTION = "yombal_signalement";

/* Un envoi porte jusqu'à trois fichiers ; le CMS met plus longtemps à les
   avaler qu'à écrire une ligne, et le signalant a déjà attendu la compression
   de ses photos. */
const DELAI_FICHIER_MS = 30_000;
const DELAI_LIGNE_MS = 10_000;

/** Le code que Directus renvoie sur violation d'unicité. */
const DOUBLON = "RECORD_NOT_UNIQUE";

/**
 * Le jeton du formulaire public. `SIGNALEMENT_TOKEN` permet de séparer les
 * droits du signalement (qui téléverse des fichiers) de ceux de la liste de
 * diffusion ; à défaut, `APP_TOKEN` fait les deux.
 */
function jeton(): string {
  const cle = process.env.SIGNALEMENT_TOKEN || process.env.APP_TOKEN;
  if (!cle) throw new Error("SIGNALEMENT_TOKEN et APP_TOKEN absents.");
  return cle;
}

/**
 * Une référence neuve, dans l'alphabet tenu par `lib/suivi` — le même des deux
 * côtés, puisque c'est lui qui relit ce qui est tiré ici.
 */
function reference(): string {
  let tirage = "";
  for (let i = 0; i < LONGUEUR; i++) {
    tirage += ALPHABET[randomInt(ALPHABET.length)];
  }
  return `${PREFIXE}-${tirage.slice(0, 4)}-${tirage.slice(4)}`;
}

async function codeErreur(reponse: Response): Promise<string | null> {
  try {
    const corps = await reponse.json();
    return corps?.errors?.[0]?.extensions?.code ?? null;
  } catch {
    return null;
  }
}

/** Une pièce jointe prête à partir : le fichier reçu et le nom qu'il portera. */
export type Piece = {
  fichier: File;
  /** Nom lisible en médiathèque : le nom d'origine ne dit rien au modérateur. */
  titre: string;
};

/**
 * Téléverse une pièce et renvoie son identifiant.
 *
 * L'ordre des parties compte : Directus applique les métadonnées lues **avant**
 * la partie `file` et ignore celles qui la suivent. Le titre et le dossier
 * passent donc en premier.
 */
async function televerser(piece: Piece, dossier: string | null): Promise<string> {
  const corps = new FormData();
  if (dossier) corps.append("folder", dossier);
  corps.append("title", piece.titre);
  corps.append("file", piece.fichier, piece.fichier.name || piece.titre);

  const reponse = await fetch(`${CMS}/files`, {
    method: "POST",
    // Pas de `content-type` ici : `fetch` doit poser lui-même la frontière
    // multipart, qu'on ne peut pas deviner.
    headers: { authorization: `Bearer ${jeton()}` },
    body: corps,
    cache: "no-store",
    signal: AbortSignal.timeout(DELAI_FICHIER_MS),
  });

  if (!reponse.ok) {
    const code = await codeErreur(reponse);
    throw new Error(
      `téléversement refusé : ${reponse.status}${code ? ` (${code})` : ""}`,
    );
  }

  /* Directus répond **204 sans corps** quand le jeton a le droit de créer un
     fichier mais pas de relire celui qu'il vient d'écrire. Le fichier est bel
     et bien en médiathèque — c'est son identifiant qui manque, et sans lui
     rien ne peut être rattaché au signalement. Le diagnostic est nommé ici :
     laissé à `JSON.parse`, il ressortait en « Unexpected end of JSON input »,
     qui ne désigne pas le droit manquant. */
  const brut = await reponse.text();
  if (!brut.trim()) {
    throw new Error(
      `téléversement accepté (${reponse.status}) mais réponse vide : il manque ` +
        "au jeton la lecture de `directus_files` — au moins le champ `id`.",
    );
  }

  let id: unknown;
  try {
    id = JSON.parse(brut)?.data?.id;
  } catch {
    throw new Error(`réponse illisible du CMS au téléversement (${reponse.status})`);
  }

  if (typeof id !== "string") throw new Error("téléversement sans identifiant");
  return id;
}

/**
 * Efface des fichiers déjà téléversés dont la ligne n'a finalement pas pu être
 * écrite. Au mieux ils disparaissent, au pire ils restent en médiathèque sans
 * rattachement — le jeton public n'a pas forcément le droit de supprimer, et
 * ce n'est pas grave : mieux vaut un orphelin qu'un signalement perdu.
 */
async function nettoyer(ids: string[]): Promise<void> {
  if (!ids.length) return;
  try {
    await fetch(`${CMS}/files`, {
      method: "DELETE",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${jeton()}`,
      },
      body: JSON.stringify(ids),
      cache: "no-store",
      signal: AbortSignal.timeout(DELAI_LIGNE_MS),
    });
  } catch (cause) {
    console.error("[signalement] fichiers orphelins", ids, cause);
  }
}

/** La ligne écrite en base, une fois les fichiers rattachés. */
export type Signalement = {
  produit: string;
  secteur: string | null;
  marque: string | null;
  anonyme: boolean;
  region: string | null;
  commune: string | null;
  contact: string | null;
  description: string | null;
  note_vocale_duree: number | null;
};

async function ecrire(ligne: Record<string, unknown>): Promise<Response> {
  return fetch(`${CMS}/items/${COLLECTION}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${jeton()}`,
    },
    body: JSON.stringify(ligne),
    // Next met en cache les `fetch` du serveur ; sur une écriture, jamais.
    cache: "no-store",
    signal: AbortSignal.timeout(DELAI_LIGNE_MS),
  });
}

/**
 * Enregistre un signalement complet et renvoie sa référence.
 *
 * Les fichiers partent d'abord : une ligne écrite d'abord puis complétée
 * laisserait, en cas de coupure, un signalement amputé de ses preuves sans que
 * personne ne le sache. Ici l'échec est franc — rien n'est enregistré, le
 * signalant est invité à réessayer, et les fichiers déjà montés sont effacés.
 */
export async function enregistrer(
  signalement: Signalement,
  photos: Piece[],
  audio: Piece | null,
): Promise<string> {
  const dossier = process.env.DIRECTUS_DOSSIER_SIGNALEMENTS || null;
  const montes: string[] = [];

  try {
    /* En série et non en parallèle : trois envois simultanés de plusieurs Mo
       depuis une fonction serverless saturent sa bande passante sortante, et
       le CMS applique de toute façon une limite de requêtes concurrentes. */
    const idsPhotos: string[] = [];
    for (const photo of photos) {
      const id = await televerser(photo, dossier);
      montes.push(id);
      idsPhotos.push(id);
    }

    let idAudio: string | null = null;
    if (audio) {
      idAudio = await televerser(audio, dossier);
      montes.push(idAudio);
    }

    const base = {
      ...signalement,
      photo_1: idsPhotos[0] ?? null,
      photo_2: idsPhotos[1] ?? null,
      note_vocale: idAudio,
    };

    /* La référence est tirée au hasard et porte une contrainte d'unicité :
       plutôt que de relire la collection avant d'écrire — droit que le jeton
       public n'a pas, et vérification de toute façon sujette à concurrence —
       on laisse le CMS trancher et on retire en cas de collision. Sur trente
       caractères puissance huit, la deuxième tentative n'arrivera jamais. */
    for (let essai = 0; essai < 3; essai++) {
      const ref = reference();
      const reponse = await ecrire({ ...base, reference: ref });
      if (reponse.ok) return ref;

      const code = await codeErreur(reponse);
      if (code === DOUBLON) continue;

      // Le jeton n'est jamais journalisé. Un 401 ou un 403 ici le désigne, lui
      // et pas le signalant : droits manquants sur la collection ou les fichiers.
      throw new Error(`CMS ${reponse.status}${code ? ` (${code})` : ""}`);
    }

    throw new Error("référence introuvable après trois tirages");
  } catch (cause) {
    await nettoyer(montes);
    throw cause;
  }
}

/* --------------------------------------------------------- le suivi public */

/**
 * Les seuls champs que la lecture publique demande au CMS.
 *
 * La liste est courte par construction et non par filtrage : ce qui n'est pas
 * demandé ici ne traverse jamais le réseau, et n'a donc pas à être retiré plus
 * loin. Le jeton public n'a d'ailleurs le droit de lire que ceux-là —
 * `scripts/directus-signalements.mjs` accorde exactement cette liste.
 */
const CHAMPS_SUIVI = [
  "reference",
  "statut",
  "produit",
  "date_created",
  "date_updated",
  "transmis_a",
  "date_transmission",
] as const;

type LigneSuivi = {
  reference?: string | null;
  statut?: string | null;
  produit?: string | null;
  date_created?: string | null;
  date_updated?: string | null;
  transmis_a?: string | null;
  date_transmission?: string | null;
};

/**
 * L'avancement d'un dossier, cherché par sa référence.
 *
 * `null` veut dire « aucun dossier ne porte cette référence » ; une erreur
 * levée veut dire que le CMS n'a pas répondu. Les deux ne se confondent pas :
 * la page annonce l'un comme une saisie à revoir, l'autre comme une panne de
 * notre côté.
 *
 * La référence est posée en paramètre encodé et non concaténée telle quelle :
 * elle vient d'une saisie, même déjà normalisée.
 */
export async function avancement(ref: string): Promise<Avancement | null> {
  const parametres = new URLSearchParams({
    "filter[reference][_eq]": ref,
    fields: CHAMPS_SUIVI.join(","),
    limit: "1",
  });

  const reponse = await fetch(
    `${CMS}/items/${COLLECTION}?${parametres}`,
    {
      headers: { authorization: `Bearer ${jeton()}` },
      cache: "no-store",
      signal: AbortSignal.timeout(DELAI_LIGNE_MS),
    },
  );

  if (!reponse.ok) {
    const code = await codeErreur(reponse);
    /* Un 403 ici ne dit rien du dossier : il dit que le jeton public n'a pas
       la lecture de la collection, ou pas celle de ces champs-là. Le nommer
       évite de chercher du côté de la référence saisie. */
    throw new Error(
      `CMS ${reponse.status}${code ? ` (${code})` : ""} — vérifier la lecture de ` +
        `\`${COLLECTION}\` (${CHAMPS_SUIVI.join(", ")}) sur le jeton public.`,
    );
  }

  const corps = (await reponse.json()) as { data?: LigneSuivi[] } | null;
  const ligne = corps?.data?.[0];
  if (!ligne) return null;

  return {
    reference: ligne.reference ?? ref,
    /* Un statut inconnu de l'application — ajouté au CMS sans être déclaré ici
       — est ramené au premier temps plutôt qu'affiché tel quel : mieux vaut
       annoncer moins d'avancement que du charabia. */
    statut: estStatut(ligne.statut) ? ligne.statut : STATUT_DEFAUT,
    produit: ligne.produit ?? null,
    depose: ligne.date_created ?? null,
    maj: ligne.date_updated ?? null,
    /* Le nom de l'autorité et la date ne sont montrés qu'une fois le dossier
       parti : avant, le champ peut être rempli d'un projet de transmission qui
       n'a pas encore eu lieu, et l'annoncer serait une promesse. */
    transmisA: ligne.statut === "transmis" ? ligne.transmis_a ?? null : null,
    dateTransmission:
      ligne.statut === "transmis" ? ligne.date_transmission ?? null : null,
  };
}
