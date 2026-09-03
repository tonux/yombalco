/**
 * L'accès aux signalements citoyens, côté backoffice.
 *
 * La lecture passe par `ADMIN_TOKEN`. Le jeton du formulaire public
 * (`SIGNALEMENT_TOKEN`) ne sait qu'écrire et relire la référence qu'il vient
 * de poser : il ne peut pas ressortir un dossier, et c'est le but — la clé qui
 * circule dans une page ouverte ne doit pas donner accès aux contacts ni aux
 * photos des signalants.
 *
 * Ce module ne doit jamais être importé par un composant client : il lirait le
 * jeton depuis le navigateur, où il vaut `undefined`, et embarquerait le code
 * d'accès au CMS dans le bundle public. Le vocabulaire partagé avec l'interface
 * vit dans `lib/admin/etats.ts`.
 */
import {
  SANS_SECTEUR,
  STATUT_DEFAUT,
  statutDe,
  type CompteSecteur,
  type FiltreSignalements,
  type MajSignalement,
  type PageSignalements,
  type Signalement,
} from "@/lib/admin/etats";

const CMS = (
  process.env.DIRECTUS_URL || "https://cms.communautesenegalaise.com"
).replace(/\/+$/, "");

const COLLECTION = "yombal_signalement";

const DELAI_MS = 15_000;

/* Un fichier met plus longtemps à venir qu'une ligne : une note vocale de trois
   minutes pèse quelques centaines de kilo-octets, et le CMS la relit depuis son
   stockage. */
const DELAI_FICHIER_MS = 30_000;

/** Vingt dossiers par page : ce qui tient dans un écran sans le faire ramer. */
export const PAR_PAGE = 20;

/* Tous les champs, y compris le récit : le dossier s'ouvre depuis la liste déjà
   chargée, sans second aller-retour. Vingt récits de 4 000 signes font 80 Ko au
   pire — moins qu'une seule des photos qu'ils accompagnent. */
const CHAMPS = [
  "id",
  "reference",
  "statut",
  "produit",
  "secteur",
  "marque",
  "anonyme",
  "region",
  "commune",
  "contact",
  "description",
  "note_vocale",
  "note_vocale_duree",
  "photo_1",
  "photo_2",
  "date_created",
  "date_updated",
  "transmis_a",
  "date_transmission",
  "note_interne",
].join(",");

/* Ce que fouille la barre de recherche. Le contact n'y est pas : on ne cherche
   pas un dossier par le numéro de qui l'a déposé. */
const CHERCHABLES = [
  "reference",
  "produit",
  "marque",
  "secteur",
  "commune",
  "region",
  "description",
] as const;

function jeton(): string {
  const cle = process.env.ADMIN_TOKEN;
  if (!cle) throw new Error("ADMIN_TOKEN absent : accès au CMS impossible.");
  return cle;
}

async function appeler(chemin: string, options: RequestInit = {}): Promise<unknown> {
  const reponse = await fetch(`${CMS}${chemin}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${jeton()}`,
      ...options.headers,
    },
    // Next met en cache les `fetch` du serveur ; sur une file de traitement,
    // une page tiède est une page fausse.
    cache: "no-store",
    signal: AbortSignal.timeout(DELAI_MS),
  });

  if (!reponse.ok) {
    const detail = await reponse.text().catch(() => "");
    throw new Error(`CMS ${reponse.status} — ${detail.slice(0, 200)}`);
  }

  if (reponse.status === 204) return null;
  return reponse.json();
}

/**
 * Le filtre d'un onglet de statut.
 *
 * « Nouveau » ramasse aussi les lignes sans statut : le champ a été ajouté
 * après coup et porte un défaut, mais une ligne écrite avant lui vaut `null`.
 * Sans cette clause, elle ne s'afficherait sous aucun onglet — invisible sans
 * jamais avoir été traitée.
 */
const clauseStatut = (valeur: string) =>
  valeur === STATUT_DEFAUT
    ? { _or: [{ statut: { _eq: valeur } }, { statut: { _null: true } }] }
    : { statut: { _eq: valeur } };

/**
 * Le filtre d'un secteur.
 *
 * Le secteur n'a pas de valeur par défaut au CMS : un dossier déposé avant que
 * le champ n'existe, ou par un formulaire qui ne l'envoyait pas, vaut `null`.
 * La chaîne vide est traitée avec lui — c'est le même dossier à instruire, et
 * personne ne cherche « le secteur nommé rien ».
 */
const clauseSecteur = (valeur: string) =>
  valeur === SANS_SECTEUR
    ? { _or: [{ secteur: { _null: true } }, { secteur: { _eq: "" } }] }
    : { secteur: { _eq: valeur } };

const lignesDe = (brut: unknown): Signalement[] =>
  ((brut as { data?: Signalement[] } | null)?.data ?? []) as Signalement[];

/** Une ligne d'agrégat, telle que Directus la rend. */
type Groupe = {
  statut?: string | null;
  secteur?: string | null;
  count?: number | string | { id?: number | string };
};

/* Directus renvoie `count` tantôt en nombre, tantôt en objet (`{ id: "4" }`),
   et toujours en chaîne sur les bases qui comptent en 64 bits. */
function nombreDe(count: Groupe["count"]): number {
  const brut = typeof count === "object" && count !== null ? count.id : count;
  const nombre = Number(brut ?? 0);
  return Number.isFinite(nombre) ? nombre : 0;
}

const groupesDe = (brut: unknown): Groupe[] =>
  ((brut as { data?: Groupe[] } | null)?.data ?? []) as Groupe[];

/**
 * Le nombre de dossiers par statut, sans le filtre courant.
 *
 * Les onglets de la file doivent annoncer ce qu'ils contiennent, y compris
 * celui sur lequel on n'est pas ; le tableau de bord et la pastille du menu
 * lisent le même agrégat. L'échec remonte ici — c'est à l'appelant de décider
 * s'il vaut un message ou un simple silence.
 */
export async function compteursParStatut(): Promise<Record<string, number>> {
  const brut = await appeler(
    `/items/${COLLECTION}?aggregate[count]=id&groupBy=statut`,
  );

  const total: Record<string, number> = {};
  for (const groupe of groupesDe(brut)) {
    const cle = statutDe(groupe.statut ?? null);
    total[cle] = (total[cle] ?? 0) + nombreDe(groupe.count);
  }
  return total;
}

/**
 * La file croisée : chaque secteur, statut par statut.
 *
 * Un seul agrégat pour les deux lectures. Le total par statut s'en déduit — le
 * demander à part ferait un second aller-retour, et surtout deux instantanés
 * pris à des moments différents : un dossier déposé entre les deux ferait un
 * onglet et une carte de secteur qui ne s'accordent pas.
 *
 * Le nom du secteur est celui écrit dans la ligne, sans table de correspondance
 * : la liste de `lib/signalement.ts` peut évoluer, et un secteur retiré du
 * formulaire garde des dossiers à instruire.
 */
export async function croiserSecteurs(): Promise<CompteSecteur[]> {
  const brut = await appeler(
    `/items/${COLLECTION}?aggregate[count]=id&groupBy=secteur,statut`,
  );

  const paniers = new Map<string, CompteSecteur>();
  for (const groupe of groupesDe(brut)) {
    const nom = groupe.secteur?.trim() || null;
    const cle = nom ?? SANS_SECTEUR;
    const panier = paniers.get(cle) ?? { secteur: nom, total: 0, parStatut: {} };
    const statut = statutDe(groupe.statut ?? null);
    const nombre = nombreDe(groupe.count);
    panier.total += nombre;
    panier.parStatut[statut] = (panier.parStatut[statut] ?? 0) + nombre;
    paniers.set(cle, panier);
  }

  /* Du plus lourd au plus léger : ce qui pèse sur la file se lit en premier.
     « Sans secteur » ferme la marche quel que soit son volume — c'est un défaut
     de saisie, pas un domaine de la vie chère. */
  return [...paniers.values()].sort((a, b) => {
    if (!a.secteur) return 1;
    if (!b.secteur) return -1;
    return b.total - a.total || a.secteur.localeCompare(b.secteur, "fr");
  });
}

/* Dans la file, un agrégat refusé ne doit pas emporter la page : la liste, elle,
   arrive. `null` distingue le refus d'une base vide — l'un mérite un repli sur
   l'agrégat simple pour garder les onglets, l'autre non. */
const croisementTolerant = (): Promise<CompteSecteur[] | null> =>
  croiserSecteurs().catch((cause) => {
    console.error("[admin] croisement des secteurs indisponible :", cause);
    return null;
  });

/** Le total par statut, replié depuis le croisement déjà lu. */
function replierParStatut(secteurs: CompteSecteur[]): Record<string, number> {
  const total: Record<string, number> = {};
  for (const secteur of secteurs) {
    for (const [statut, nombre] of Object.entries(secteur.parStatut)) {
      total[statut] = (total[statut] ?? 0) + nombre;
    }
  }
  return total;
}

/** Une page de la file de traitement, filtrée et comptée. */
export async function lister(
  filtre: FiltreSignalements,
): Promise<PageSignalements> {
  const page = Math.max(1, Math.floor(filtre.page) || 1);

  const conditions: Record<string, unknown>[] = [];
  if (filtre.statut) conditions.push(clauseStatut(filtre.statut));
  /* Contre `null` et non par véracité : `SANS_SECTEUR` est la chaîne vide, et
     c'est un filtre à part entière. */
  if (filtre.secteur !== null) conditions.push(clauseSecteur(filtre.secteur));

  const cherche = filtre.recherche.trim().slice(0, 120);
  if (cherche) {
    conditions.push({
      _or: CHERCHABLES.map((champ) => ({ [champ]: { _icontains: cherche } })),
    });
  }

  const params = new URLSearchParams({
    limit: String(PAR_PAGE),
    page: String(page),
    /* Par date de dépôt et non par identifiant : la clé primaire est un UUID,
       elle ne dit rien de l'ordre d'arrivée. */
    sort: "-date_created",
    fields: CHAMPS,
    meta: "filter_count",
  });
  if (conditions.length) {
    params.set("filter", JSON.stringify({ _and: conditions }));
  }

  const [brut, secteurs] = await Promise.all([
    appeler(`/items/${COLLECTION}?${params}`),
    croisementTolerant(),
  ]);

  const total =
    (brut as { meta?: { filter_count?: number } } | null)?.meta?.filter_count ?? 0;

  /* Le croisement porte les deux agrégats. S'il a échoué — un CMS qui refuse de
     grouper sur deux champs, un droit manquant sur `secteur` — les onglets se
     rabattent sur l'agrégat simple : perdre le bandeau des secteurs est un
     désagrément, perdre la charge de travail par statut serait une file
     aveugle. */
  const compteurs = secteurs
    ? replierParStatut(secteurs)
    : await compteursParStatut().catch(() => ({}));

  return {
    lignes: lignesDe(brut),
    total,
    compteurs,
    secteurs: secteurs ?? [],
    page,
    pages: Math.max(1, Math.ceil(total / PAR_PAGE)),
    erreur: null,
  };
}

/** Écrit le suivi d'un dossier et renvoie la ligne telle qu'elle est en base. */
export async function modifier(
  id: string,
  maj: MajSignalement,
): Promise<Signalement> {
  const brut = await appeler(
    `/items/${COLLECTION}/${encodeURIComponent(id)}?fields=${CHAMPS}`,
    { method: "PATCH", body: JSON.stringify(maj) },
  );

  const ligne = (brut as { data?: Signalement } | null)?.data;
  if (!ligne) throw new Error("Le CMS n'a pas renvoyé le dossier modifié.");
  return ligne;
}

/**
 * Le fichier brut, tel que la médiathèque le rend.
 *
 * La réponse du CMS est renvoyée sans être lue : la route qui appelle cette
 * fonction repasse le flux au navigateur. Charger en mémoire une note vocale
 * de plusieurs mégaoctets pour la recracher aussitôt n'apporterait rien, et
 * `range` — que réclame la barre de lecture d'un `<audio>` pour se déplacer
 * dans le son — ne survivrait pas au détour.
 */
export async function lireFichier(
  id: string,
  plage: string | null,
): Promise<Response> {
  const entetes: Record<string, string> = { authorization: `Bearer ${jeton()}` };
  if (plage) entetes.range = plage;

  return fetch(`${CMS}/assets/${encodeURIComponent(id)}`, {
    headers: entetes,
    cache: "no-store",
    signal: AbortSignal.timeout(DELAI_FICHIER_MS),
  });
}
