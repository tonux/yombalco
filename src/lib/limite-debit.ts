/**
 * Un garde-fou de débit, en mémoire.
 *
 * Il ne prétend pas à la rigueur : l'hébergement fait tourner plusieurs
 * instances de la fonction, chacune avec son propre compteur, et une instance
 * recyclée repart de zéro. Ce qu'il arrête, c'est la rafale — le même
 * navigateur qui renvoie trente fois le même formulaire, ou un robot qui a
 * trouvé la route. Un envoi méthodique depuis vingt adresses passera, et c'est
 * la modération qui le verra.
 *
 * Le coût est nul tant que personne n'abuse : rien n'est stocké hors du
 * processus, et la table est purgée à chaque appel.
 */

type Empreinte = { jusqua: number; compte: number };

const table = new Map<string, Empreinte>();

/* Au-delà, la table est purgée de fond en comble plutôt qu'au fil de l'eau :
   une fuite mémoire sur une fonction qui vit des heures serait le vrai risque. */
const TAILLE_MAX = 10_000;

/**
 * Consomme un jeton pour cette clé. Renvoie `false` si le quota est dépassé.
 *
 * @param cle      ce qu'on compte — ici l'adresse IP vue par l'hébergement.
 * @param quota    nombre d'envois autorisés dans la fenêtre.
 * @param fenetreMs durée de la fenêtre glissante.
 */
export function autorise(
  cle: string,
  quota: number,
  fenetreMs: number,
): boolean {
  const maintenant = Date.now();

  if (table.size > TAILLE_MAX) {
    for (const [k, v] of table) if (v.jusqua <= maintenant) table.delete(k);
    if (table.size > TAILLE_MAX) table.clear();
  }

  const vue = table.get(cle);
  if (!vue || vue.jusqua <= maintenant) {
    table.set(cle, { jusqua: maintenant + fenetreMs, compte: 1 });
    return true;
  }

  vue.compte++;
  return vue.compte <= quota;
}

/**
 * L'adresse du visiteur, telle que la voit l'hébergement.
 *
 * `x-forwarded-for` porte la chaîne des relais ; la première entrée est le
 * client. Elle est falsifiable en théorie, mais Netlify et Vercel réécrivent
 * l'en-tête en bordure — ce qui arrive ici a été posé par eux.
 */
export function adresse(entetes: Headers): string {
  const chaine = entetes.get("x-nf-client-connection-ip") ||
    entetes.get("x-real-ip") ||
    entetes.get("x-forwarded-for") ||
    "";
  return chaine.split(",")[0]!.trim() || "inconnue";
}
