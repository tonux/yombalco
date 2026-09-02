/**
 * L'adresse du backoffice, écrite une seule fois.
 *
 * Elle ne vaut pas protection : ce qui garde le backoffice, c'est le mot de
 * passe long, le cookie signé, le délai sur échec et l'en-tête `noindex`.
 * Changer `/admin` en quelque chose qu'on ne devine pas fait autre chose, et
 * c'est utile aussi : les robots qui balaient les chemins connus — `/admin`,
 * `/wp-admin`, `/administrator` — n'atteignent plus la page de connexion, donc
 * n'essaient plus de mots de passe dessus. Moins de bruit dans les journaux, et
 * la force brute doit d'abord trouver la porte.
 *
 * ⚠ Cette constante ne pilote pas le routage : Next lit l'arborescence de
 * `src/app`. Si elle change, renommer aussi le dossier `src/app/yombal-admin`,
 * et l'inverse. Elle sert à ce que tous les liens et toutes les pièces jointes
 * suivent d'un seul geste.
 */
export const BACKOFFICE = "/yombal-admin";

/** Les trois pages, nommées plutôt que recopiées. */
export const PAGES = {
  bord: BACKOFFICE,
  signalements: `${BACKOFFICE}/signalements`,
  abonnes: `${BACKOFFICE}/abonnes`,
} as const;

/**
 * L'adresse d'une pièce jointe, servie par le relais du backoffice.
 *
 * Les fichiers ne sortent jamais du CMS en direct : cette route vérifie la
 * session avant d'aller les chercher.
 */
export const piece = (id: string, telecharger = false) =>
  `${BACKOFFICE}/fichier/${id}${telecharger ? "?telecharger=1" : ""}`;
