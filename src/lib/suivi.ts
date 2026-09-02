/**
 * Vocabulaire du suivi public d'un signalement.
 *
 * Ce module est lu des deux côtés — le formulaire de suivi dans le navigateur,
 * la route de lecture sur le serveur. Il ne contient donc que des données et
 * des fonctions pures : aucune clé, aucun accès réseau.
 *
 * Il est aussi la seule source de l'alphabet des références : `lib/signalements`
 * le lit pour les tirer, ce fichier pour les relire.
 */

/**
 * Alphabet Crockford : ni I, ni L, ni O, ni U, ni 0, ni 1. Une référence est
 * lue au téléphone et recopiée à la main — les caractères qui se confondent en
 * coûtent la relecture.
 *
 * Le revers : aucune correction automatique n'est possible. Un `O` saisi ne
 * peut être ramené à rien, puisque ni `O` ni `0` n'appartiennent à l'alphabet.
 * On le refuse donc au format plutôt que de le chercher en base.
 */
export const ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ";

/** `SG-XXXX-XXXX` : huit caractères tirés, coupés en deux pour la lecture. */
export const PREFIXE = "SG";
export const LONGUEUR = 8;

/**
 * Ramène une saisie humaine à la forme canonique, ou `null` si elle n'en est
 * pas une.
 *
 * Ce qui est toléré : la casse, les espaces, les tirets absents ou en trop, le
 * préfixe oublié. Ce qui ne l'est pas : un caractère hors alphabet — il
 * signale une lecture erronée, et la chercher en base ne ferait que consommer
 * un essai pour rien.
 */
export function normaliser(saisie: string): string | null {
  const brut = saisie.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const corps = brut.startsWith(PREFIXE) ? brut.slice(PREFIXE.length) : brut;

  if (corps.length !== LONGUEUR) return null;
  for (const caractere of corps) {
    if (!ALPHABET.includes(caractere)) return null;
  }

  return `${PREFIXE}-${corps.slice(0, 4)}-${corps.slice(4)}`;
}

/**
 * Le cycle de vie, dit au signalant.
 *
 * Les valeurs et les couleurs sont celles de `lib/admin/etats.ts` — même
 * pastille des deux côtés, sinon le dossier change d'apparence en changeant de
 * lecteur. Les textes, eux, sont réécrits : le backoffice parle entre
 * modérateurs (« invérifiable ou de mauvaise foi »), cette page parle à
 * quelqu'un qui a pris le risque de signaler. Si un statut bouge là-bas, le
 * faire bouger ici.
 *
 * `etape` situe le dossier sur le chemin ordinaire, en quatre temps. Les
 * issues qui sortent de ce chemin valent `null` : elles n'ont pas de rang, et
 * une barre de progression qui les afficherait comme un recul mentirait.
 */
export const AVANCEMENT = [
  {
    valeur: "nouveau",
    libelle: "Reçu",
    dit: "Ton signalement est enregistré. Il n'a pas encore été examiné — c'est normal, les dossiers sont repris dans l'ordre d'arrivée.",
    fond: "var(--bordure-claire)",
    encre: "var(--texte-3)",
    etape: 1,
  },
  {
    valeur: "en_verification",
    libelle: "En vérification",
    dit: "Quelqu'un s'en occupe : le récit, les pièces et le prix annoncé sont en cours de recoupement.",
    fond: "var(--jaune-clair)",
    encre: "var(--jaune-texte)",
    etape: 2,
  },
  {
    valeur: "documente",
    libelle: "Documenté",
    dit: "Vérifié et étayé. Le dossier est prêt à partir à l'autorité compétente.",
    fond: "var(--vert-tres-clair)",
    encre: "var(--vert-fonce)",
    etape: 3,
  },
  {
    valeur: "transmis",
    libelle: "Transmis aux autorités",
    dit: "Le dossier a été transmis à l'autorité compétente. La suite ne dépend plus de nous, et nous n'avons pas la main sur son traitement.",
    fond: "var(--vert)",
    encre: "#ffffff",
    etape: 4,
  },
  {
    valeur: "classe",
    libelle: "Classé sans suite",
    dit: "Après examen, il n'y avait pas matière à instruire. Ce n'est pas un doute sur ta bonne foi : signaler restait la bonne chose à faire.",
    fond: "var(--bordure-claire)",
    encre: "var(--tertiaire)",
    etape: null,
  },
  {
    valeur: "rejete",
    libelle: "Non retenu",
    dit: "Après examen, ce signalement n'a pas pu être retenu : hors du champ de la campagne, ou invérifiable en l'état. Tu peux en déposer un autre, mieux documenté.",
    fond: "var(--rouge-clair)",
    encre: "var(--rouge-fonce)",
    etape: null,
  },
] as const;

export type Statut = (typeof AVANCEMENT)[number]["valeur"];

/** Les quatre temps du chemin ordinaire, pour la barre de progression. */
export const ETAPES = AVANCEMENT.filter((a) => a.etape !== null);

export const STATUT_DEFAUT: Statut = "nouveau";

export const estStatut = (valeur: unknown): valeur is Statut =>
  AVANCEMENT.some((a) => a.valeur === valeur);

/* Une ligne écrite avant l'ajout du champ porte `null` : elle est neuve, pas
   sans statut — comme du côté du backoffice. */
export const marqueAvancement = (valeur: string | null) =>
  AVANCEMENT.find((a) => a.valeur === valeur) ??
  AVANCEMENT.find((a) => a.valeur === STATUT_DEFAUT)!;

/**
 * Ce que la route publique accepte de renvoyer, et rien d'autre.
 *
 * Ni le récit, ni les pièces, ni la localité, ni le contact, ni les notes du
 * backoffice : une référence est courte, elle se lit par-dessus l'épaule et se
 * retrouve sur un bout de papier. Ce qu'elle ouvre doit rester sans valeur
 * pour qui n'a pas déposé le signalement.
 */
export type Avancement = {
  reference: string;
  statut: Statut;
  /** Le produit ou service visé : de quoi confirmer qu'on lit le bon dossier. */
  produit: string | null;
  depose: string | null;
  maj: string | null;
  transmisA: string | null;
  dateTransmission: string | null;
};

export type EtatSuivi =
  | { statut: "vide" }
  | { statut: "recherche" }
  | { statut: "trouve"; dossier: Avancement }
  | { statut: "invalide"; message: string }
  | { statut: "introuvable"; message: string }
  | { statut: "erreur"; message: string };

export const SUIVI_INITIAL: EtatSuivi = { statut: "vide" };

/** « 3 septembre 2026 » — la date telle qu'on la lit dans une phrase. */
export function jour(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
