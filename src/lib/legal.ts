/**
 * Les informations d'identité des textes légaux, tenues en un seul endroit.
 *
 * Les trois pages — mentions légales, conditions d'utilisation, confidentialité
 * — les lisent ici. Il n'y a donc qu'un fichier à remplir, et aucun risque
 * qu'une adresse de contact soit corrigée sur une page et oubliée sur les deux
 * autres.
 *
 * ⚠ Tant qu'une valeur commence par `À COMPLÉTER`, elle s'affiche en évidence
 * sur la page, en jaune : un texte légal publié avec un trou doit se voir au
 * premier coup d'œil, pas se lire comme s'il était fini.
 */

import { LIMITES } from "@/lib/signalement";

export const A_COMPLETER = "À COMPLÉTER";

const mo = (octets: number) =>
  `${(octets / 1024 / 1024).toFixed(octets % (1024 * 1024) ? 1 : 0)} Mo`;

/**
 * Les plafonds, écrits à partir des constantes qui les appliquent réellement.
 *
 * Un texte légal qui annonce une limite que le code n'applique plus est une
 * promesse fausse. En le dérivant de `LIMITES`, la phrase suit le code au lieu
 * de le doubler.
 */
export const LIMITES_TEXTE =
  `L'ensemble des pièces jointes ne peut dépasser ${mo(LIMITES.ENVOI_OCTETS_MAX)}, ` +
  `dont ${mo(LIMITES.PHOTO_OCTETS_MAX)} par photographie. Au-delà, le formulaire ` +
  "le dit avant l'envoi et indique ce qu'il faut retirer.";

/** Marque une information encore manquante, avec ce qu'il faut y mettre. */
export const manque = (quoi: string) => `${A_COMPLETER} — ${quoi}`;

export const estManquant = (valeur: string) => valeur.startsWith(A_COMPLETER);

/**
 * L'éditeur.
 *
 * Le collectif n'a pas la personnalité morale : juridiquement, il ne peut ni
 * être responsable de traitement au sens de la loi 2008-12, ni être assigné, ni
 * contracter. Ce sont donc des personnes physiques qui répondent de la
 * plateforme, et la loi impose d'en nommer au moins une. C'est pour cela que
 * `responsable` n'est pas facultatif : sans nom, la page n'est pas conforme, et
 * la responsabilité retombe de toute façon sur ceux qui tiennent le site.
 */
export const EDITEUR = {
  nom: "Collectif #30JoursPourLeJustePrix",
  forme:
    "Collectif citoyen sans personnalité morale, constitué de bénévoles agissant à titre individuel",
  responsable: "Ndongo SAMB",
  adresse: "Dakar, Sénégal",
  telephone: "+221 77 715 54 82",
  courriel: "contact@yombal.co",
} as const;

/** Le directeur de la publication, au sens de la loi sur la presse en ligne. */
export const PUBLICATION = {
  directeur: "Momar Assane Diouf",
} as const;

/**
 * Les hébergeurs. Ils doivent être nommés, et il y en a trois : le site, la
 * base qui porte les signalements, et l'acheminement des courriels.
 *
 * Le site et la base tournent sur la même infrastructure — l'instance Directus
 * de `cms.communautesenegalaise.com` résout vers 212.28.184.177, qui appartient
 * à Contabo GmbH et est enregistrée en Allemagne. Ce n'est pas un détail de
 * plomberie : les signalements, les photographies, les voix et les cinq mille
 * adresses de la liste sont donc traités **hors du Sénégal**, ce que la loi
 * 2008-12 encadre. La politique de confidentialité doit le dire, et la CDP le
 * demandera.
 */
export const HEBERGEURS = {
  site: {
    nom: "Contabo GmbH",
    adresse: manque(
      "adresse postale complète de Contabo GmbH, à recopier de votre facture (siège à Munich, Allemagne)",
    ),
    pays: "Allemagne — Union européenne",
  },
  donnees: {
    nom: "Contabo GmbH, sur une instance Directus administrée par le collectif",
    adresse: "Munich, Allemagne",
    pays: "Allemagne — Union européenne",
  },
  courriel: {
    nom: "Resend, Inc.",
    role: "acheminement des courriels de la liste de diffusion",
    pays: "États-Unis",
  },
} as const;

/**
 * La formalité préalable auprès de la Commission de protection des données
 * personnelles (CDP).
 *
 * La loi n° 2008-12 du 25 janvier 2008 subordonne tout traitement de données à
 * caractère personnel à une formalité préalable auprès de la CDP. Elle est due
 * **avant** la collecte, et la plateforme collecte déjà. Tant que cette
 * constante n'est pas renseignée, la page le dit — mieux vaut l'écrire soi-même
 * que se le faire dire.
 */
export const CDP = {
  /* Écrit tel quel, et non « déclaration déposée » : annoncer une formalité qui
     n'a pas été engagée serait une fausse déclaration de plus, et c'est
     précisément ce que la CDP viendrait vérifier. La phrase changera pour le
     numéro de récépissé le jour où il sera délivré. */
  recepisse:
    "Déclaration en préparation. Le numéro de récépissé sera porté ici dès sa délivrance.",
  /* La CDP siège à Dakar. Ses coordonnées exactes changent : les vérifier sur
     son site officiel avant publication plutôt que les recopier d'ici. */
  contact: "Commission de protection des données personnelles (CDP), Dakar",
} as const;

/** La date que portent les trois textes. À avancer à chaque modification. */
export const MAJ = "2 septembre 2026";

/**
 * Le droit applicable, cité sans numéro d'article.
 *
 * Les intitulés et les dates sont vérifiables ; les articles se renumérotent au
 * fil des réformes, et un renvoi faux vaut moins que pas de renvoi du tout.
 */
export const TEXTES = [
  {
    titre: "Loi n° 2008-12 du 25 janvier 2008",
    objet:
      "portant sur la protection des données à caractère personnel — elle institue la CDP, impose une formalité préalable à tout traitement, et fixe les droits des personnes concernées",
  },
  {
    titre: "Loi n° 2008-08 du 25 janvier 2008",
    objet:
      "sur les transactions électroniques — elle fixe notamment les informations qu'un service en ligne doit rendre publiques sur son éditeur",
  },
  {
    titre: "Loi n° 2008-10 du 25 janvier 2008",
    objet: "loi d'orientation relative à la société de l'information",
  },
  {
    titre: "Loi n° 2008-11 du 25 janvier 2008",
    objet:
      "sur la cybercriminalité — elle réprime notamment les atteintes aux systèmes de traitement automatisé de données",
  },
  {
    titre: "Code pénal sénégalais",
    objet:
      "pour ce qui touche à la diffamation, à l'injure et à la dénonciation calomnieuse",
  },
  {
    titre: "Code des obligations civiles et commerciales",
    objet: "pour la responsabilité civile et la valeur des présentes conditions",
  },
] as const;
