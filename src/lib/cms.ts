/**
 * L'adresse du CMS, lue en un seul endroit.
 *
 * Elle était écrite trois fois : `lib/signalements.ts` et
 * `lib/admin/signalements.ts` lisaient `DIRECTUS_URL`, `lib/admin/abonnes.ts`
 * portait l'adresse en dur. Une variable d'environnement qu'une moitié de
 * l'application respecte et l'autre ignore ne se voit pas en développement, où
 * elle est absente et où tout le monde retombe sur le même défaut — elle se
 * voit en production, sous la forme d'une section qui marche à côté d'une
 * section qui ne marche pas, avec le même jeton.
 *
 * Désormais : ou bien tout parle au même CMS, ou bien rien ne lui parle. Une
 * panne dit la vérité au lieu de désigner un jeton qui n'y est pour rien.
 *
 * Ce module est réservé au serveur. Aucun composant client ne doit l'importer :
 * il n'y lirait qu'`undefined`.
 */

const DEFAUT = "https://cms.communautesenegalaise.com";

/**
 * La racine de l'API, sans barre finale.
 *
 * Ce qu'on attend est l'origine seule — `https://cms.exemple.com`. Les chemins
 * (`/items/...`, `/files`, `/assets/...`) sont ajoutés par les appelants ; une
 * variable qui en porterait déjà un produirait des adresses en double, et un
 * 404 que personne ne rattacherait à la configuration. Le cas est donc corrigé
 * et journalisé plutôt que subi.
 */
function racine(): string {
  const brute = (process.env.DIRECTUS_URL || DEFAUT).trim().replace(/\/+$/, "");

  const chemin = brute.replace(/^https?:\/\/[^/]+/i, "");
  if (chemin) {
    console.warn(
      `[cms] DIRECTUS_URL porte un chemin (« ${chemin} ») ; seule l'origine est ` +
        "attendue. Le chemin est retiré — corriger la variable pour lever ce message.",
    );
    return brute.slice(0, brute.length - chemin.length);
  }

  return brute;
}

export const CMS = racine();

/** L'adresse d'une collection, pour ne pas recoller les chemins à la main. */
export const collection = (nom: string) => `${CMS}/items/${nom}`;
