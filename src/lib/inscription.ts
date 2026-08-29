/**
 * Vocabulaire partagé entre le formulaire et l'action d'inscription.
 *
 * Ces valeurs vivent ici et non dans `app/actions.ts` : un fichier « use
 * server » ne peut exporter que des fonctions asynchrones, et Next refuse le
 * module dès qu'il y trouve une constante.
 */
export type EtatInscription = {
  statut: "vide" | "ok" | "deja" | "invalide" | "erreur";
  message: string;
};

export const ETAT_INITIAL: EtatInscription = { statut: "vide", message: "" };
