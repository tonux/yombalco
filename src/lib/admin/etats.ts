/**
 * Vocabulaire partagé entre les formulaires du backoffice et leurs actions.
 *
 * Ces types vivent ici et non dans `app/admin/actions.ts` pour la même raison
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
