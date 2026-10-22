/**
 * Le mémorandum de fin de campagne et la déclaration de presse qui l'a
 * présenté.
 *
 * Les PDF font foi : ils sont signés et circulent tels quels. Ce fichier n'en
 * reprend que ce qui doit se lire sans les ouvrir — les chiffres, les
 * demandes, la suite — pour qu'un lecteur sur téléphone n'ait pas à
 * télécharger 3 Mo pour savoir ce que la campagne réclame. Un chiffre corrigé
 * dans le PDF se corrige ici aussi.
 */

export const DATE_MEMORANDUM = "2026-10-19";
export const DATE_DECLARATION = "2026-10-22";

export type Document = {
  titre: string;
  detail: string;
  href: string;
  poids: string;
};

export const DOCUMENTS: Document[] = [
  {
    titre: "Le mémorandum",
    detail: "Bilan complet, comptes, SEN LOCATION et recommandations · 10 pages",
    href: "/assets/docs/Memorandum_30JPLJP_C30.pdf",
    poids: "2,8 Mo",
  },
  {
    titre: "La déclaration de presse",
    detail: "Le texte lu devant la presse · 3 pages",
    href: "/assets/docs/Declaration_de_presse_C30.pdf",
    poids: "240 Ko",
  },
];

export const DESTINATAIRES = [
  "Présidence de la République",
  "Primature",
  "Ministère du Commerce",
  "Ministère de l'Industrie",
  "Ministère de l'Énergie",
  "Ministère de l'Urbanisme et du Logement",
  "Assemblée nationale",
  "CONAREL",
  "CRSE",
];

export const SIGNATAIRES = [
  { nom: "Citoyens engagés pour le juste prix", qualite: "C30" },
  { nom: "Me Aly Kane", qualite: "R3 Deggu" },
  { nom: "Amnesty International Sénégal", qualite: "" },
  { nom: "Xuman", qualite: "" },
];

/* Les chiffres numériques sont ceux du bilan Yombal arrêté au 7 septembre ;
   ceux du terrain viennent des marches et causeries qui ont suivi. */
export const CHIFFRES = [
  { valeur: "7 000+", libelle: "inscriptions sur yombal.co" },
  { valeur: "470", libelle: "abus de prix signalés" },
  { valeur: "6,94 M", libelle: "vues cumulées sur les réseaux" },
  { valeur: "2 452", libelle: "signatures vérifiées de la pétition" },
  { valeur: "~400", libelle: "citoyens rencontrés à Dakar, Mbour et Pikine" },
  { valeur: "30 km", libelle: "courus en un jour par Bira Mbodj, le 4 octobre" },
];

export const RECOMMANDATIONS: { titre: string; detail: string }[] = [
  {
    titre: "Publier les textes d'application",
    detail: "des mesures annoncées, en priorité l'arrêté sur le gel des loyers, avec un calendrier public.",
  },
  {
    titre: "Rendre opérationnel l'observatoire de la vie chère",
    detail: "avec des prix de référence publiés chaque semaine et une place pour la société civile.",
  },
  {
    titre: "Traiter les 470 signalements",
    detail: "transmis via Yombal et rendre compte des contrôles et sanctions qui en découlent ; doter les services de contrôle de moyens supplémentaires.",
  },
  {
    titre: "Agir sur l'alimentation",
    detail: "(44 % des signalements) : contrôle des marges, transparence sur la formation des prix, soutien à la production locale, et reconnaissance officielle des Commerçants du juste prix.",
  },
  {
    titre: "Réviser la tarification de l'électricité et de l'eau",
    detail: "(18 % des signalements) : publier la structure des tarifs, évaluer l'impact des tranches, élargir l'accès au solaire.",
  },
  {
    titre: "Réguler durablement le marché locatif",
    detail: ": appliquer le gel des loyers, encadrer cautions et frais d'agence.",
  },
  {
    titre: "Rendre les soins accessibles",
    detail: ": médicaments essentiels disponibles, coût des actes médicaux réduit, couverture sanitaire effective.",
  },
  {
    titre: "Étendre les tarifs sociaux du transport",
    detail: "au-delà du BRT.",
  },
  {
    titre: "Maîtriser le coût des fournitures scolaires",
    detail: ", avec la transparence sur les prix pratiqués par Didactikos, jugés chers par les familles.",
  },
];

export const DEMANDES = [
  "Une audience pour remettre le mémorandum et les signalements collectés",
  "Un calendrier public de mise en œuvre de chaque mesure annoncée",
  "Un point d'étape conjoint d'ici trois mois",
];

export const SUITE: { titre: string; texte: string }[] = [
  {
    titre: "Trois commissions",
    texte: "Le collectif devient Citoyens engagés pour le juste prix. Trois commissions suivent désormais l'alimentation (44 % des signalements), l'eau et l'énergie (18 %), et le logement (11 %).",
  },
  {
    titre: "Les Commerçants du juste prix",
    texte: "Lancés le jeudi 22 octobre : identifier et faire connaître les commerçants qui pratiquent des prix justes et affichés. Le juste prix existe, et ceux qui le respectent méritent d'être soutenus.",
  },
  {
    titre: "SEN LOCATION",
    texte: "Une plateforme nationale pour réguler et sécuriser les locations : registre des logements, référentiel des loyers, contrats numériques, cautions consignées à la CDC, médiation en ligne.",
  },
  {
    titre: "Pause pendant les JOJ",
    texte: "Les activités de terrain sont suspendues pendant les Jeux Olympiques de la Jeunesse, pour contribuer à leur réussite. La veille citoyenne continue en ligne sur Yombal.",
  },
];

/* Les jours qui closent la campagne, tels que la timeline de l'accueil les
   montre à la suite des actes. */
export const CHRONOLOGIE: {
  date: string;
  ton: "vert" | "jaune" | "rouge";
  etapes: { titre: string; detail: string }[];
}[] = [
  {
    date: DATE_MEMORANDUM,
    ton: "vert",
    etapes: [
      {
        titre: "Mémorandum signé",
        detail: "Avec Me Aly Kane (R3 Deggu), Amnesty International Sénégal et Xuman",
      },
    ],
  },
  {
    date: DATE_DECLARATION,
    ton: "rouge",
    etapes: [
      { titre: "Déclaration de presse", detail: "Le bilan des 30 jours et nos demandes" },
      { titre: "Commerçants du juste prix", detail: "Lancement de l'initiative" },
    ],
  },
];
