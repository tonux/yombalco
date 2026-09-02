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
  STATUT_DEFAUT,
  statutDe,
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

const lignesDe = (brut: unknown): Signalement[] =>
  ((brut as { data?: Signalement[] } | null)?.data ?? []) as Signalement[];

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
  const groupes =
    ((brut as { data?: unknown[] } | null)?.data ?? []) as {
      statut?: string | null;
      count?: number | string | { id?: number | string };
    }[];

  const total: Record<string, number> = {};
  for (const groupe of groupes) {
    /* Directus renvoie `count` tantôt en nombre, tantôt en objet
       (`{ id: "4" }`), et toujours en chaîne sur les bases qui comptent en
       64 bits. */
    const brutCompte =
      typeof groupe.count === "object" && groupe.count !== null
        ? groupe.count.id
        : groupe.count;
    const nombre = Number(brutCompte ?? 0);
    if (!Number.isFinite(nombre)) continue;
    const cle = statutDe(groupe.statut ?? null);
    total[cle] = (total[cle] ?? 0) + nombre;
  }
  return total;
}

/* Dans la file, un agrégat refusé ne doit pas emporter la page : les onglets
   s'affichent alors sans compteur, et la liste, elle, arrive. */
const compteursTolerants = (): Promise<Record<string, number>> =>
  compteursParStatut().catch((cause) => {
    console.error("[admin] compteurs de signalements indisponibles :", cause);
    return {};
  });

/** Une page de la file de traitement, filtrée et comptée. */
export async function lister(
  filtre: FiltreSignalements,
): Promise<PageSignalements> {
  const page = Math.max(1, Math.floor(filtre.page) || 1);

  const conditions: Record<string, unknown>[] = [];
  if (filtre.statut) conditions.push(clauseStatut(filtre.statut));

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

  const [brut, parStatut] = await Promise.all([
    appeler(`/items/${COLLECTION}?${params}`),
    compteursTolerants(),
  ]);

  const total =
    (brut as { meta?: { filter_count?: number } } | null)?.meta?.filter_count ?? 0;

  return {
    lignes: lignesDe(brut),
    total,
    compteurs: parStatut,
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
