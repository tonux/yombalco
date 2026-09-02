/**
 * Vocabulaire partagé du signalement citoyen.
 *
 * Ce module est importé des deux côtés — le formulaire dans le navigateur, la
 * route d'envoi sur le serveur. Il ne contient donc que des données et des
 * fonctions pures : aucune clé, aucun accès réseau.
 *
 * Les listes `REGIONS` et `SECTEURS` sont recopiées dans
 * `scripts/directus-signalements.mjs`, qui tourne hors du bundle Next et ne
 * peut pas les importer. Si l'une bouge, bouger l'autre.
 */

/** Les quatorze régions du Sénégal, plus la diaspora qui signale aussi. */
export const REGIONS = [
  "Dakar",
  "Diourbel",
  "Fatick",
  "Kaffrine",
  "Kaolack",
  "Kédougou",
  "Kolda",
  "Louga",
  "Matam",
  "Saint-Louis",
  "Sédhiou",
  "Tambacounda",
  "Thiès",
  "Ziguinchor",
  "Hors du Sénégal",
] as const;

/**
 * Le secteur ne filtre rien : il oriente le dossier vers l'autorité
 * compétente. Aucun secteur n'est exclu du dispositif, public comme privé —
 * d'où « Autre », qui reste une entrée normale et non un rebut.
 */
export const SECTEURS = [
  "Alimentation",
  "Énergie et carburant",
  "Eau et électricité",
  "Télécommunications",
  "Transport",
  "Santé",
  "Éducation",
  "Logement et immobilier",
  "Banque et finance",
  "Commerce et distribution",
  "Service public et administration",
  "Autre",
] as const;

/**
 * Les bornes, tenues au même endroit pour les deux côtés : le formulaire s'en
 * sert pour prévenir avant l'envoi, la route pour refuser après. Un contrôle
 * de navigateur n'engage personne — celui du serveur fait foi.
 */
export const LIMITES = {
  PRODUIT_MAX: 160,
  MARQUE_MAX: 160,
  COMMUNE_MAX: 120,
  CONTACT_MAX: 160,
  DESCRIPTION_MAX: 4000,

  PHOTOS_MAX: 2,
  /* Après compression côté navigateur une photo pèse 200 à 400 Ko. La marge
     tient compte des envois qui échappent à la compression (format exotique,
     canvas indisponible) sans laisser passer une rafale de 12 Mpx. */
  PHOTO_OCTETS_MAX: 6 * 1024 * 1024,

  AUDIO_SECONDES_MAX: 180,
  AUDIO_OCTETS_MAX: 6 * 1024 * 1024,
} as const;

/** Ce que la route accepte de recevoir, quel que soit ce que dit le client. */
export const TYPES_PHOTO = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
] as const;

export const TYPES_AUDIO = [
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/mpeg",
  "audio/aac",
  "audio/wav",
  "audio/x-m4a",
] as const;

/** Le corps envoyé par le formulaire, tel que la route le nomme. */
export const CHAMPS = {
  produit: "produit",
  secteur: "secteur",
  marque: "marque",
  anonyme: "anonyme",
  region: "region",
  commune: "commune",
  contact: "contact",
  description: "description",
  photos: "photos",
  audio: "audio",
  audioDuree: "audio_duree",
  /** Champ leurre : un humain ne le voit pas, un robot le remplit. */
  leurre: "site",
} as const;

export type EtatSignalement =
  | { statut: "vide" }
  | { statut: "envoi" }
  | { statut: "ok"; reference: string }
  | { statut: "invalide"; message: string }
  | { statut: "erreur"; message: string };

export const ETAT_INITIAL: EtatSignalement = { statut: "vide" };

/**
 * Un type MIME arrive parfois avec ses paramètres (`audio/webm;codecs=opus`),
 * et le navigateur laisse le champ vide sur un format qu'il ne reconnaît pas.
 */
export function typeSimple(type: string): string {
  return type.split(";")[0]!.trim().toLowerCase();
}

export const estPhoto = (type: string): boolean =>
  (TYPES_PHOTO as readonly string[]).includes(typeSimple(type));

export const estAudio = (type: string): boolean =>
  (TYPES_AUDIO as readonly string[]).includes(typeSimple(type));

/** « 1 min 24 s » — la durée telle qu'on la lit sous un bouton d'écoute. */
export function duree(secondes: number): string {
  const s = Math.max(0, Math.round(secondes));
  const m = Math.floor(s / 60);
  return m ? `${m} min ${String(s % 60).padStart(2, "0")} s` : `${s} s`;
}
