/**
 * La session du backoffice.
 *
 * Pas de base de sessions ni de dépendance d'authentification : un seul compte,
 * défini par variables d'environnement, et un cookie signé qui porte sa propre
 * date de péremption. Le serveur ne retient rien — il vérifie une signature,
 * ce qui marche aussi bien sur une instance que sur dix, et survit à un
 * redéploiement.
 *
 * La signature passe par la Web Crypto plutôt que par `node:crypto` : la même
 * implémentation vaut en environnement Node et en périphérie, sans branche.
 */
import { cookies } from "next/headers";

const COOKIE = "jp_admin";

/** Huit heures : une séance de travail, pas un accès permanent. */
const DUREE_MS = 8 * 60 * 60 * 1000;

const encodeur = new TextEncoder();

/**
 * Les identifiants et la clé de signature. Lus à chaque appel et non figés au
 * chargement du module : sur un hébergement qui recycle les instances, une
 * variable changée doit prendre effet au redémarrage, pas au prochain build.
 */
function reglages() {
  const identifiant = process.env.ADMIN_IDENTIFIANT;
  const motDePasse = process.env.ADMIN_MOT_DE_PASSE;
  const secret = process.env.ADMIN_SECRET;
  if (!identifiant || !motDePasse || !secret) return null;
  return { identifiant, motDePasse, secret };
}

/** Ce qui manque, dit nommément — pour que le journal désigne la variable. */
export function configurationAdmin(): string | null {
  const manque = (
    ["ADMIN_IDENTIFIANT", "ADMIN_MOT_DE_PASSE", "ADMIN_SECRET"] as const
  ).filter((v) => !process.env[v]);
  return manque.length ? manque.join(", ") : null;
}

/* Comparer deux chaînes sans que la durée de la comparaison ne révèle où elles
   divergent. On compare les empreintes et non les chaînes : elles font toujours
   32 octets, la boucle a donc la même durée quelles que soient les longueurs
   comparées — ce qu'un `===`, qui sort au premier octet différent, ne donne
   pas. */
async function empreinte(valeur: string): Promise<Uint8Array> {
  const brut = await crypto.subtle.digest("SHA-256", encodeur.encode(valeur));
  return new Uint8Array(brut);
}

async function egal(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([empreinte(a), empreinte(b)]);
  let ecart = 0;
  for (let i = 0; i < 32; i++) ecart |= x[i] ^ y[i];
  return ecart === 0;
}

async function signer(charge: string, secret: string): Promise<string> {
  const cle = await crypto.subtle.importKey(
    "raw",
    encodeur.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", cle, encodeur.encode(charge));
  return Buffer.from(signature).toString("base64url");
}

/**
 * Vérifie le couple identifiant / mot de passe et pose le cookie.
 *
 * Le délai sur échec est délibéré : sans base pour compter les tentatives, il
 * est la seule chose qui sépare un mot de passe faible d'une attaque par force
 * brute. Il ne remplace pas un mot de passe long — il achète du temps.
 */
export async function ouvrirSession(
  identifiant: string,
  motDePasse: string,
): Promise<boolean> {
  const conf = reglages();
  if (!conf) return false;

  /* Les deux comparaisons sont toujours faites, même si la première échoue :
     sortir plus tôt sur un identifiant faux dirait à l'attaquant qu'il a trouvé
     le bon nom d'utilisateur. */
  const [nomOk, passeOk] = await Promise.all([
    egal(identifiant, conf.identifiant),
    egal(motDePasse, conf.motDePasse),
  ]);

  if (!nomOk || !passeOk) {
    await new Promise((suite) => setTimeout(suite, 600));
    return false;
  }

  const peremption = String(Date.now() + DUREE_MS);
  const jeton = `${peremption}.${await signer(peremption, conf.secret)}`;

  const boite = await cookies();
  boite.set(COOKIE, jeton, {
    httpOnly: true,
    sameSite: "lax",
    // En développement le site est en clair : un cookie `secure` ne serait
    // jamais renvoyé et la connexion tournerait en rond.
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(DUREE_MS / 1000),
  });
  return true;
}

export async function fermerSession(): Promise<void> {
  const boite = await cookies();
  boite.delete(COOKIE);
}

/**
 * La session est-elle valide ? Appelée par la page ET par chaque action : une
 * action serveur est une route HTTP publique, la protection de la page qui la
 * rend ne la couvre pas.
 */
export async function sessionValide(): Promise<boolean> {
  const conf = reglages();
  if (!conf) return false;

  const jeton = (await cookies()).get(COOKIE)?.value;
  if (!jeton) return false;

  const separateur = jeton.lastIndexOf(".");
  if (separateur === -1) return false;

  const peremption = jeton.slice(0, separateur);
  const signature = jeton.slice(separateur + 1);

  // La date est vérifiée après la signature : une date non signée est une date
  // que le porteur du cookie a pu choisir lui-même.
  if (!(await egal(signature, await signer(peremption, conf.secret)))) {
    return false;
  }

  const limite = Number(peremption);
  return Number.isFinite(limite) && Date.now() < limite;
}

/** Barrière à placer en tête de toute action serveur du backoffice. */
export async function exigerSession(): Promise<void> {
  if (!(await sessionValide())) throw new Error("Session expirée.");
}
