/**
 * Le bilan financier de la campagne, tenu en un seul endroit.
 *
 * La page publique ne fait que le mettre en forme : mettre le bilan à jour se
 * résume à ajouter une ligne ici et à déplacer `ARRETE_AU`. Les totaux ne sont
 * jamais écrits à la main — ils sont calculés à partir des lignes, parce qu'un
 * total recopié finit toujours par contredire le détail qu'il résume, et
 * qu'une page de transparence qui ne tombe pas juste vaut moins que pas de
 * page du tout.
 */

export type Ligne = {
  intitule: string;
  /**
   * Montant en francs CFA. `null` désigne une contribution en nature : elle
   * figure au bilan parce qu'elle a bien servi à la campagne, mais elle
   * n'entre dans aucun total, aucun franc n'ayant été reçu ni versé.
   */
  montant: number | null;
  /** D'où vient la ligne, ou ce qu'elle recouvre. */
  precision?: string;
};

/** La date à laquelle les comptes ci-dessous ont été arrêtés. */
export const ARRETE_AU = "2026-09-06";

export const DEPENSES: Ligne[] = [
  { intitule: "T-shirts", montant: 35_000 },
  { intitule: "Packs d'eau", montant: 21_000 },
  { intitule: "Transport", montant: 5_000 },
  { intitule: "Agents sono", montant: 50_000 },
  {
    intitule: "Sonorisation",
    montant: null,
    precision: "Don d'Amnesty International — matériel prêté, non facturé",
  },
];

export const RECETTES: Ligne[] = [
  { intitule: "Cotisations des membres", montant: 80_000 },
  { intitule: "Dons", montant: 55_000 },
];

/** Les contributions en nature sont hors total : elles ne sont pas de l'argent. */
const total = (lignes: Ligne[]) =>
  lignes.reduce((somme, ligne) => somme + (ligne.montant ?? 0), 0);

export const TOTAL_DEPENSES = total(DEPENSES);
export const TOTAL_RECETTES = total(RECETTES);
export const RESTE = TOTAL_RECETTES - TOTAL_DEPENSES;

/**
 * Les milliers sont séparés par une espace insécable : le montant ne se coupe
 * jamais en fin de ligne, et il se lit comme sur l'affiche. L'espace pleine est
 * préférée à l'étroite — aux corps de titre où les montants sont posés, celle-ci
 * se referme au point de faire lire « 135000 ».
 */
export const francs = (montant: number) =>
  `${String(montant).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} F CFA`;

const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

/**
 * Une date ISO écrite en toutes lettres, sans passer par `toLocaleDateString` :
 * le rendu ne dépend alors ni du fuseau du serveur, ni des données de langue
 * embarquées dans l'exécution.
 */
export const enToutesLettres = (iso: string) => {
  const [an, mois, jour] = iso.split("-").map(Number);
  return `${jour} ${MOIS[mois - 1]} ${an}`;
};
