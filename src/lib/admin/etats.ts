/**
 * Vocabulaire partagé entre les formulaires du backoffice et leurs actions.
 *
 * Ces types vivent ici et non dans `app/yombal-admin/actions.ts` pour la même raison
 * que ceux de l'inscription : un fichier « use server » ne peut rien exporter
 * d'autre que des fonctions asynchrones.
 */

export type EtatConnexion = { erreur: string | null };

export type DetailImport = {
  /** Adresses valides et distinctes trouvées dans le fichier. */
  lues: number;
  ajoutes: number;
  dejaConnues: number;
  doublonsFichier: number;
  /** Refusées par le CMS, malgré le filtre — une course avec le formulaire public. */
  refuses: number;
  rejets: { ligne: number; valeur: string }[];
};

export type EtatImport = {
  statut: "vide" | "ok" | "erreur";
  message: string;
  detail?: DetailImport;
};

export type EtatEnvoi = {
  statut: "encours" | "fini" | "erreur";
  envoyes: number;
  /** Adresses malformées sorties de la file sans envoi : elles sont à corriger au CMS. */
  ecartees: number;
  /** Quelques-unes, telles qu'elles sont en base, pour les retrouver. */
  exemples: string[];
  /** -1 quand le nombre exact n'a pas été recompté : l'interface le décompte. */
  restants: number;
  message: string | null;
};

export const IMPORT_INITIAL: EtatImport = { statut: "vide", message: "" };
export const CONNEXION_INITIALE: EtatConnexion = { erreur: null };

/* --------------------------------------------------------------------------
   Signalements citoyens

   Ce vocabulaire-ci est lu des deux côtés : la liste et le dossier sont rendus
   dans le navigateur, la lecture du CMS se fait sur le serveur. Il ne contient
   donc que des types et des données — l'accès au CMS vit dans
   `lib/admin/signalements.ts`, qui n'est jamais importé par un composant client.
   -------------------------------------------------------------------------- */

/** Un signalement tel que le backoffice le lit, champ pour champ. */
export type Signalement = {
  id: string;
  reference: string | null;
  statut: string | null;
  produit: string | null;
  secteur: string | null;
  marque: string | null;
  anonyme: boolean;
  region: string | null;
  commune: string | null;
  contact: string | null;
  description: string | null;
  /** Identifiants de médiathèque : ils ne s'ouvrent que par la route de relais du backoffice. */
  note_vocale: string | null;
  note_vocale_duree: number | null;
  photo_1: string | null;
  photo_2: string | null;
  date_created: string | null;
  date_updated: string | null;
  transmis_a: string | null;
  date_transmission: string | null;
  note_interne: string | null;
};

/**
 * Le cycle de vie d'un dossier, dans l'ordre où il le parcourt.
 *
 * Les valeurs et les couleurs reprennent celles posées au CMS par
 * `scripts/directus-signalements.mjs` : un dossier ouvert ici puis rouvert
 * dans Directus doit porter la même pastille. Si l'une bouge, bouger l'autre.
 */
export const STATUTS = [
  {
    valeur: "nouveau",
    libelle: "Nouveau",
    aide: "Reçu, pas encore regardé.",
    fond: "var(--bordure-claire)",
    encre: "var(--texte-3)",
  },
  {
    valeur: "en_verification",
    libelle: "En vérification",
    aide: "Pris en charge : on recoupe le récit, les pièces, le prix annoncé.",
    fond: "var(--jaune-clair)",
    encre: "var(--jaune-texte)",
  },
  {
    valeur: "documente",
    libelle: "Documenté",
    aide: "Vérifié et étayé. Prêt à être transmis.",
    fond: "var(--vert-tres-clair)",
    encre: "var(--vert-fonce)",
  },
  {
    valeur: "transmis",
    libelle: "Transmis aux autorités",
    aide: "Parti à l'autorité compétente — nommer laquelle et quand.",
    fond: "var(--vert)",
    encre: "#ffffff",
  },
  {
    valeur: "classe",
    libelle: "Classé sans suite",
    aide: "Rien à instruire, sans que le signalant soit en cause.",
    fond: "var(--bordure-claire)",
    encre: "var(--tertiaire)",
  },
  {
    valeur: "rejete",
    libelle: "Rejeté",
    aide: "Hors sujet, invérifiable ou de mauvaise foi.",
    fond: "var(--rouge-clair)",
    encre: "var(--rouge-fonce)",
  },
] as const;

export type Statut = (typeof STATUTS)[number]["valeur"];

/* Le CMS pose « nouveau » par défaut, mais une ligne écrite avant que le champ
   n'existe porte `null` : elle est traitée comme neuve plutôt que comme sans
   statut, faute de quoi elle n'apparaîtrait sous aucun filtre. */
export const STATUT_DEFAUT: Statut = "nouveau";

export const estStatut = (valeur: unknown): valeur is Statut =>
  STATUTS.some((s) => s.valeur === valeur);

export const statutDe = (valeur: string | null): Statut =>
  estStatut(valeur) ? valeur : STATUT_DEFAUT;

export const marqueStatut = (valeur: string | null) =>
  STATUTS.find((s) => s.valeur === statutDe(valeur))!;

/**
 * La couleur d'un statut dans une barre, qui n'est pas celle de sa pastille.
 *
 * Une pastille porte du texte : son fond doit rester pâle. Un segment de barre
 * ne porte rien, il doit se distinguer de son voisin — et deux statuts partagent
 * le même fond pâle (« nouveau » et « classé »), ce qui donnerait deux gris
 * identiques dans la même barre et une légende qui ne légende plus rien.
 */
const TEINTES: Record<Statut, string> = {
  nouveau: "var(--gris-clair)",
  en_verification: "var(--jaune)",
  documente: "var(--vert-bordure)",
  transmis: "var(--vert)",
  classe: "var(--tertiaire)",
  rejete: "var(--rouge)",
};

export const teinteStatut = (valeur: string | null): string =>
  TEINTES[statutDe(valeur)];

/**
 * Les deux statuts qui attendent quelqu'un.
 *
 * Un dossier neuf et un dossier en cours de vérification sont l'un et l'autre du
 * travail ouvert : c'est ce nombre-là que porte la pastille du menu, le tableau
 * de bord et chaque carte de secteur — d'où un seul endroit pour le calculer.
 */
export const A_TRAITER: readonly Statut[] = ["nouveau", "en_verification"];

export const nombreATraiter = (compteurs: Record<string, number>): number =>
  A_TRAITER.reduce((somme, statut) => somme + (compteurs[statut] ?? 0), 0);

/** Ce qu'un secteur pèse dans la file, statut par statut. */
export type CompteSecteur = {
  /** `null` : des dossiers sont arrivés sans secteur renseigné. */
  secteur: string | null;
  total: number;
  /** Clés de `STATUTS` ; les statuts absents du secteur n'y figurent pas. */
  parStatut: Record<string, number>;
};

/**
 * La valeur de filtre qui désigne les dossiers sans secteur.
 *
 * `null` veut déjà dire « tous les secteurs » ; il fallait une seconde valeur
 * pour « ceux qui n'en portent pas », et la chaîne vide ne peut être le nom
 * d'aucun secteur réel.
 */
export const SANS_SECTEUR = "";

/**
 * Ce que la liste sait filtrer. `statut: null` et `secteur: null` veulent dire
 * « tous » ; attention, `secteur` se teste contre `null` et non par sa
 * véracité — `SANS_SECTEUR` est un filtre, pas une absence de filtre.
 */
export type FiltreSignalements = {
  statut: string | null;
  secteur: string | null;
  recherche: string;
  page: number;
};

export const FILTRE_INITIAL: FiltreSignalements = {
  statut: null,
  secteur: null,
  recherche: "",
  page: 1,
};

export type PageSignalements = {
  lignes: Signalement[];
  /** Nombre de dossiers correspondant au filtre, toutes pages confondues. */
  total: number;
  /** Par statut et sans filtre : c'est ce que portent les onglets. */
  compteurs: Record<string, number>;
  /** Par secteur et sans filtre, du plus lourd au plus léger. */
  secteurs: CompteSecteur[];
  page: number;
  pages: number;
  erreur: string | null;
};

export const PAGE_VIDE: PageSignalements = {
  lignes: [],
  total: 0,
  compteurs: {},
  secteurs: [],
  page: 1,
  pages: 0,
  erreur: null,
};

/**
 * Les seuls champs que le backoffice écrit.
 *
 * Le récit, les pièces et l'identité du signalant n'en font pas partie :
 * un dossier se traite, il ne se réécrit pas. Ce qui est arrivé du formulaire
 * reste tel quel — c'est ce qui lui donne sa valeur de témoignage.
 */
export type MajSignalement = {
  statut: Statut;
  transmis_a: string | null;
  date_transmission: string | null;
  note_interne: string | null;
};
