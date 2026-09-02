/**
 * Les trois constantes que toutes les pages du backoffice répètent.
 *
 * Elles vivaient en double dans la console et dans la file de traitement ; à
 * la troisième page, une divergence d'un pixel entre deux cartes voisines
 * devenait une question de temps. Ce qui reste propre à un écran — la taille
 * d'un champ, celle d'un bouton — reste chez lui : ce fichier ne tient que ce
 * qui doit être identique partout.
 */

export const CARTE =
  "background:var(--carte); border:var(--trait-fin) solid var(--bordure);" +
  " border-radius:var(--r-carte); padding:24px;";

export const TITRE_SECTION =
  "margin:0 0 4px; font-family:var(--font-titre),var(--font-corps),sans-serif;" +
  " font-size:17px; font-weight:800; letter-spacing:-.01em; color:var(--noir);";

export const AIDE =
  "margin:0 0 20px; font-size:13.5px; line-height:1.55; color:var(--tertiaire);";
