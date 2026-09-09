/**
 * Le bilan de la mobilisation, tenu en un seul endroit.
 *
 * Le bilan financier dit où va l'argent ; celui-ci dit ce que la campagne a
 * produit. Les deux vivent sur la même page et obéissent à la même règle : ce
 * qui est affiché est ce qui a été constaté, à une date écrite en tête, et se
 * met à jour en corrigeant ces lignes — pas en retouchant une image.
 *
 * Les chiffres sont écrits tels qu'ils ont été relevés et publiés (« +7 000 »,
 * « 6,94 M ») plutôt qu'en nombres à mettre en forme : ce sont des ordres de
 * grandeur arrondis à la main, et les recalculer donnerait une fausse
 * précision — un « 7 000 » exact qu'on ne pourrait pas défendre. Seuls les
 * pourcentages sont des nombres, parce que la page en trace la barre.
 */

import { DEBUT } from "@/lib/programme";

/** Le premier jour compté, celui qui ouvre les trente. */
export const DEBUT_MOBILISATION = DEBUT;

/** La date à laquelle ce bilan a été arrêté. */
export const ARRETE_AU_MOBILISATION = "2026-09-07";

/** Le nombre de jours couverts, annoncé en titre comme sur l'affiche. */
export const JOURS_COUVERTS = 7;

/* ---------------------------------------------------------------------------
   La mobilisation numérique
   --------------------------------------------------------------------------- */

export type Chiffre = {
  /** Le nombre tel qu'il se lit : « +7 000 », « 6,94 M ». */
  valeur: string;
  intitule: string;
  /** Ce que le chiffre recouvre, quand l'intitulé seul l'abrège. */
  precision?: string;
};

export const NUMERIQUE: Chiffre[] = [
  {
    valeur: "+7 000",
    intitule: "inscrits sur la plateforme",
    precision: "yombal.co",
  },
  { valeur: "470", intitule: "signalements citoyens reçus" },
  {
    valeur: "+18 000",
    intitule: "nouveaux abonnés",
    precision: "sur les réseaux sociaux",
  },
  {
    valeur: "6,94 M",
    intitule: "vues cumulées",
    precision: "sur Facebook, TikTok, Instagram et X",
  },
  { valeur: "20", intitule: "articles dans la presse écrite" },
];

/* ---------------------------------------------------------------------------
   Ce qui est signalé
   --------------------------------------------------------------------------- */

export type Secteur = {
  intitule: string;
  /** Part des signalements reçus, en pour cent. */
  part: number;
};

/**
 * Les trois secteurs les plus signalés. La somme ne fait pas cent : le reste
 * se répartit entre les autres secteurs, et la page le dit plutôt que de
 * laisser croire à un total.
 */
export const TOP_SIGNALEMENTS: Secteur[] = [
  { intitule: "Alimentation", part: 44 },
  { intitule: "Eau & électricité", part: 18 },
  { intitule: "Logement & immobilier", part: 11 },
];

/* ---------------------------------------------------------------------------
   Les réseaux, compte par compte
   --------------------------------------------------------------------------- */

export type Audience = {
  /** La même clé que dans `lib/reseaux` : le nom et l'adresse viennent de là. */
  cle: "x" | "instagram" | "tiktok" | "facebook";
  /** Ce qui a été gagné sur ce compte, une mesure par ligne. */
  mesures: string[];
};

export const AUDIENCES: Audience[] = [
  {
    cle: "instagram",
    mesures: ["+6 800 abonnés", "+1,5 M de vues", "277 contenus partagés"],
  },
  { cle: "tiktok", mesures: ["+5 000 abonnés"] },
  { cle: "facebook", mesures: ["+1 600 abonnés"] },
  { cle: "x", mesures: ["+5 M de vues"] },
];

/* ---------------------------------------------------------------------------
   Les effets de la campagne
   --------------------------------------------------------------------------- */

export type Effet = {
  /** La date de l'annonce, en ISO — elle est mise en forme à l'affichage. */
  date: string;
  texte: string;
};

/**
 * Les annonces intervenues dans le contexte de la campagne.
 *
 * « Dans le contexte » et non « à cause de » : la campagne ne s'attribue pas
 * des décisions dont elle ne détient pas la preuve qu'elle les a provoquées.
 * Elle les date, à côté de sa propre mobilisation, et laisse le lecteur faire
 * le rapprochement. La formulation de la page suit cette règle.
 */
export const EFFETS: Effet[] = [
  {
    date: "2026-08-31",
    texte:
      "Annonce de la levée de la mesure de gel des importations d'oignons par le Ministre de l'Industrie.",
  },
  {
    date: "2026-09-02",
    texte:
      "Le Conseil des ministres a demandé de renforcer les dispositifs de maîtrise des prix et d'accélérer la régulation des loyers.",
  },
  {
    date: "2026-09-07",
    texte:
      "Baisse de 50 % des tarifs du BRT pour les populations vulnérables.",
  },
];

/* ---------------------------------------------------------------------------
   La marche citoyenne
   --------------------------------------------------------------------------- */

export const MARCHE = {
  nom: "Des paniers vides",
  itineraire: "Senelec Castors → Jet d'Eau",
  participants: "+200",
  /** Qui est venu : la marche n'était le fait d'aucun groupe en particulier. */
  composition:
    "hommes, femmes, jeunes, adultes, retraités, veuves, fonctionnaires, entrepreneurs et citoyens.",
  revendications: [
    "Le prix des denrées alimentaires",
    "Le coût du logement",
    "Le prix de l'électricité",
    "Le pouvoir d'achat",
    "Le prix du carburant",
    "D'autres produits et préoccupations liés à la vie chère",
  ],
  /** Les rédactions venues couvrir la marche. */
  medias: "+15",
  /** Le mot d'ordre porté sur les pancartes. */
  motDOrdre: "Des paniers vides, pas un avenir vide !",
};
