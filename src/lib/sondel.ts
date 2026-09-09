/**
 * La veille citoyenne « Le retour de Sondel », tenue en un seul endroit.
 *
 * C'est le premier contenu du site qui ait une heure de début *et* une heure
 * de fin. Tout le reste — le programme, le bilan — se contente d'être daté ;
 * celui-ci change trois fois de discours en cinq minutes, et il doit le faire
 * seul. Un bandeau qui appelle encore à éteindre ses lumières le lundi matin
 * coûte plus cher que le bandeau ne rapporte : une campagne qui laisse traîner
 * une date périmée abîme le crédit qu'elle réclame sur les prix.
 *
 * D'où la règle : rien n'est écrit « en dur » au présent ou au futur dans les
 * composants. Ils demandent l'état à `etatVeille()` et disent ce qui
 * correspond. Le jour où la veille est reconduite, seules les deux dates
 * ci-dessous changent.
 */

/**
 * Le Sénégal est à UTC+0 toute l'année, sans heure d'été : « 20h » sur
 * l'affiche et `20:00:00+00:00` désignent le même instant, sans ambiguïté
 * pour le serveur, le navigateur d'un participant à Dakar ou celui d'un
 * membre de la diaspora.
 */
export const DEBUT_VEILLE = "2026-09-13T20:00:00+00:00";
export const FIN_VEILLE = "2026-09-13T20:05:00+00:00";

export const VEILLE = {
  /** Le nom de l'opération, tel qu'il est scandé. */
  nom: "Le retour de Sondel",
  /** Ce qu'elle est, en une ligne, sous le nom. */
  sousTitre: "Veille du juste prix",
  chapeau: "Une veille citoyenne pour dénoncer la cherté de l'électricité.",
  /** Le créneau, écrit comme sur l'affiche. */
  creneau: "de 20h à 20h05",
  /** Le mot d'ordre des pancartes. */
  motDOrdre: "Trop chère, trop souvent, dans le noir",
  /** La citation qui porte l'appel. */
  citation:
    "Nous payons l'électricité. Pourquoi devons-nous encore nous éclairer à la bougie ?",
  /** La signature de l'affiche, en pied. */
  signature: "Même peuple, même exigence · Des services accessibles pour tous",
};

/* ---------------------------------------------------------------------------
   Comment participer
   --------------------------------------------------------------------------- */

export type Etape = {
  numero: number;
  /** L'ordre à donner, à l'impératif : c'est une consigne, pas une description. */
  consigne: string;
  /** Le complément, quand la consigne seule laisse une question ouverte. */
  precision?: string;
};

export const ETAPES: Etape[] = [
  {
    numero: 1,
    consigne: "Éteignez vos lumières",
    precision: "de 20h à 20h05.",
  },
  {
    numero: 2,
    consigne: "Allumez une bougie",
    precision: "ou une lampe à pétrole.",
  },
  {
    numero: 3,
    consigne: "Filmez votre participation",
    precision:
      "et partagez en quelques secondes votre message sur le coût de l'électricité.",
  },
  {
    numero: 4,
    consigne: "Publiez la vidéo avec le hashtag",
    precision: "sur vos réseaux, et identifiez la campagne.",
  },
];

/**
 * Les mots-dièse à reprendre, dans l'ordre où on les colle.
 *
 * Ils sont ici et non dans le composant parce que la page les affiche, le
 * bouton « copier » les recopie et le partage les reprend : trois endroits,
 * une seule écriture. Le premier est le verrouillage de la campagne — sa casse
 * chameau ne se retouche pas.
 */
export const MOTS_DIESE = ["#30JoursPourLeJustePrix", "#30JPLJP"];

/** Ce qu'on colle sous une vidéo : les deux mots-dièse, séparés d'une espace. */
export const LEGENDE = MOTS_DIESE.join(" ");

/* ---------------------------------------------------------------------------
   Les trois états de la veille
   --------------------------------------------------------------------------- */

export type EtatVeille = "avant" | "pendant" | "apres";

/**
 * Où en est la veille à un instant donné.
 *
 * L'instant est passé en paramètre plutôt que lu ici : un composant client le
 * relit à chaque seconde, un rendu serveur le fige, et les tests peuvent se
 * placer où ils veulent sans toucher à l'horloge de la machine.
 */
export function etatVeille(maintenant: number): EtatVeille {
  if (maintenant < Date.parse(DEBUT_VEILLE)) return "avant";
  if (maintenant < Date.parse(FIN_VEILLE)) return "pendant";
  return "apres";
}

/* ---------------------------------------------------------------------------
   La date, en toutes lettres
   --------------------------------------------------------------------------- */

/* Même précaution que dans `lib/programme` : tout est formaté en UTC pour que
   le serveur qui rend la page et le navigateur qui la relit écrivent le même
   jour, quel que soit le fuseau du lecteur. */
const enFrancais = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", ...options });

const COMPLET = enFrancais({ weekday: "long", day: "numeric", month: "long" });
const COURT = enFrancais({ weekday: "long", day: "numeric", month: "short" });

const capitale = (texte: string) =>
  texte.charAt(0).toUpperCase() + texte.slice(1);

/** « Dimanche 13 septembre » — la capitale est celle d'un début de ligne. */
export const DATE_VEILLE = capitale(COMPLET.format(new Date(DEBUT_VEILLE)));

/** « Dimanche 13 sept. » — pour le bandeau, où la place est comptée. */
export const DATE_VEILLE_COURTE = capitale(
  COURT.format(new Date(DEBUT_VEILLE)),
);

/** L'adresse de la veille, celle qu'on met en bio et en légende d'affiche. */
export const CHEMIN_VEILLE = "/sondel";
