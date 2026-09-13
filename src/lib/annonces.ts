/**
 * Le tableau de bord des annonces contre la vie chère, tenu en un seul endroit.
 *
 * Le bilan de la mobilisation date les annonces intervenues pendant la
 * campagne ; ce tableau les suit une par une, de la déclaration jusqu'à
 * l'effet sur les ménages. Il reprend la fiche « Juste Prix — tableau de bord »
 * du 11 septembre 2026.
 *
 * Une règle tient tout le module : le statut d'une mesure ne s'écrit pas, il
 * se déduit. C'est la dernière entrée de son historique qui le donne, et
 * chaque entrée porte sa source. Faire passer une mesure à « Décidé » oblige
 * donc à dire où l'arrêté a été publié — exactement ce que promet la fiche :
 * « le statut est actualisé uniquement sur la base d'éléments vérifiables ».
 *
 * Mettre le tableau à jour, c'est ajouter une ligne d'historique ou cocher un
 * indicateur, puis avancer `ARRETE_AU_ANNONCES`. Rien d'autre.
 */

/** La date à laquelle le tableau a été relu pour la dernière fois. */
export const ARRETE_AU_ANNONCES = "2026-09-11";

/* ---------------------------------------------------------------------------
   L'échelle de suivi
   --------------------------------------------------------------------------- */

export type Statut =
  | "annonce"
  | "decide"
  | "mise-en-oeuvre"
  | "effectif"
  | "retard";

export type Echelon = {
  cle: Statut;
  libelle: string;
  /** Ce qu'il faut avoir constaté pour qu'une mesure atteigne cet échelon. */
  critere: string;
};

/**
 * Les quatre étapes d'une mesure qui avance, dans l'ordre.
 *
 * Le retard n'en fait pas partie : ce n'est pas une étape de plus mais un
 * écart, qui peut survenir à n'importe laquelle. Il est donc tenu à part.
 */
export const ETAPES_SUIVI: Echelon[] = [
  {
    cle: "annonce",
    libelle: "Annoncé",
    critere:
      "La mesure a été déclarée publiquement. Aucun texte ni moyen n'est encore constaté.",
  },
  {
    cle: "decide",
    libelle: "Décidé",
    critere:
      "Un texte officiel est publié — arrêté, décret, autorisation — ou un budget est engagé.",
  },
  {
    cle: "mise-en-oeuvre",
    libelle: "En mise en œuvre",
    critere:
      "La mesure s'applique sur le terrain : contrôles, arrivages, structure installée.",
  },
  {
    cle: "effectif",
    libelle: "Effectif",
    critere:
      "L'effet est constaté pour les ménages : loyers tenus, prix en baisse, données publiées.",
  },
];

export const RETARD: Echelon = {
  cle: "retard",
  libelle: "Retard / non constaté",
  critere:
    "L'échéance annoncée est dépassée, ou rien n'est constaté sur le terrain malgré l'annonce.",
};

export const ECHELLE: Echelon[] = [...ETAPES_SUIVI, RETARD];

/* ---------------------------------------------------------------------------
   Les mesures
   --------------------------------------------------------------------------- */

export type Source = {
  /** Le média ou l'acte : « Le Soleil », « Journal officiel »… */
  nom: string;
  /** Le titre de l'article ou la référence du texte, tels qu'ils sont publiés. */
  titre?: string;
  /** L'adresse, seulement quand on la détient — on n'en invente pas. */
  url?: string;
};

export type Evenement = {
  /** En ISO — mise en forme à l'affichage. */
  date: string;
  statut: Statut;
  texte: string;
  source: Source;
};

export type EtatIndicateur = "a-verifier" | "constate" | "non-constate";

export type Indicateur = {
  intitule: string;
  etat: EtatIndicateur;
  /** Ce qui a été constaté, et où — obligatoire dès qu'on quitte « à vérifier ». */
  constat?: string;
};

export type Mesure = {
  numero: string;
  titre: string;
  /** Deux ou trois mots, pour les puces et le tableau où la place est comptée. */
  titreCourt: string;
  secteur: string;
  /**
   * Ce qui ferait passer la mesure à l'étape suivante — ce que le lecteur doit
   * guetter. Absent une fois la mesure effective.
   */
  prochaineEtape?: string;
  /** Ce qui a été annoncé, en deux ou trois phrases. */
  resume: string;
  /** Du plus ancien au plus récent. Le premier événement est l'annonce. */
  historique: Evenement[];
  indicateurs: Indicateur[];
  /** L'appel au signalement propre à la mesure : ce que le lecteur peut constater chez lui. */
  appel: string;
};

const SOLEIL: Source = {
  nom: "Le Soleil",
  titre:
    "Lutte contre la vie chère : le gouvernement annonce un gel temporaire des loyers",
};

/* Tous les indicateurs partent « à vérifier » : une annonce ne vaut pas
   encore mise en œuvre. */
const aVerifier = (intitules: string[]): Indicateur[] =>
  intitules.map((intitule) => ({ intitule, etat: "a-verifier" }));

export const MESURES: Mesure[] = [
  {
    numero: "01",
    titre: "Gel temporaire des loyers",
    titreCourt: "Gel des loyers",
    secteur: "Logement",
    prochaineEtape: "Publication de l'arrêté ministériel fixant le gel.",
    resume:
      "Le gouvernement annonce un gel temporaire des loyers, qui doit faire l'objet d'un arrêté ministériel. L'annonce vise à lutter contre la spéculation immobilière et à revoir le mode de calcul des surfaces corrigées.",
    historique: [
      {
        date: "2026-09-11",
        statut: "annonce",
        texte: "Annonce du gel temporaire des loyers par le gouvernement.",
        source: SOLEIL,
      },
    ],
    indicateurs: aVerifier([
      "Publication de l'arrêté ministériel",
      "Date d'entrée en vigueur",
      "Durée du gel",
      "Catégories de loyers concernées",
      "Mécanisme de contrôle",
      "Signalements reçus",
      "Évolution des loyers",
    ]),
    appel: "Ton bailleur augmente le loyer malgré l'annonce du gel ?",
  },
  {
    numero: "02",
    titre: "Importation temporaire de produits maraîchers",
    titreCourt: "Carotte et chou",
    secteur: "Alimentation",
    prochaineEtape:
      "Délivrance de l'autorisation d'importer, avec les produits et volumes concernés.",
    resume:
      "Une autorisation temporaire d'importer certains produits maraîchers, notamment la carotte et le chou, est annoncée pour répondre aux tensions saisonnières sur l'offre et contribuer à stabiliser les prix.",
    historique: [
      {
        date: "2026-09-11",
        statut: "annonce",
        texte:
          "Annonce d'une autorisation temporaire d'importer carotte, chou et d'autres produits maraîchers.",
        source: SOLEIL,
      },
    ],
    indicateurs: aVerifier([
      "Date de l'autorisation",
      "Produits concernés",
      "Volumes importés",
      "Arrivée sur les marchés",
      "Prix avant / après",
      "Disponibilité",
    ]),
    appel: "La carotte ou le chou n'ont pas baissé sur ton marché ?",
  },
  {
    numero: "03",
    titre: "Observatoire permanent de la vie chère",
    titreCourt: "Observatoire",
    secteur: "Pouvoir d'achat",
    prochaineEtape:
      "Publication de l'acte de création, avec sa composition et ses missions.",
    resume:
      "Le gouvernement annonce la création d'un Observatoire permanent de la vie chère, chargé de suivre l'évolution des prix et de renforcer la protection des consommateurs.",
    historique: [
      {
        date: "2026-09-11",
        statut: "annonce",
        texte: "Annonce de la création d'un Observatoire permanent de la vie chère.",
        source: SOLEIL,
      },
    ],
    indicateurs: aVerifier([
      "Acte de création",
      "Composition",
      "Missions",
      "Collecte des prix",
      "Fréquence des publications",
      "Mécanisme d'alerte",
      "Données publiques",
      "Signalements",
    ]),
    appel: "Un prix relevé chez toi mérite d'être porté à l'Observatoire ?",
  },
];

/* ---------------------------------------------------------------------------
   Ce qui se déduit
   --------------------------------------------------------------------------- */

/** Le statut courant : celui de la dernière entrée de l'historique. */
export const statutDe = (mesure: Mesure): Statut =>
  mesure.historique.at(-1)?.statut ?? "annonce";

/**
 * L'étape la plus avancée jamais atteinte, retard exclu.
 *
 * Une mesure décidée puis en retard reste « décidée » sur la frise : le
 * retard se signale par-dessus, il n'efface pas ce qui a été fait.
 */
export const etapeAtteinte = (mesure: Mesure): number =>
  Math.max(
    0,
    ...mesure.historique.map(({ statut }) =>
      ETAPES_SUIVI.findIndex((e) => e.cle === statut),
    ),
  );

export const echelon = (statut: Statut): Echelon =>
  ECHELLE.find((e) => e.cle === statut) ?? ETAPES_SUIVI[0];

/** La date de l'annonce : celle du premier événement. */
export const annonceLe = (mesure: Mesure): string =>
  mesure.historique[0]?.date ?? ARRETE_AU_ANNONCES;

/** Le nombre de jours pleins entre deux dates ISO (Sénégal : UTC toute l'année). */
export const joursEntre = (debut: string, maintenant: number): number =>
  Math.max(
    0,
    Math.floor((maintenant - Date.parse(`${debut}T00:00:00Z`)) / 864e5),
  );

export const indicateursVerifies = (mesure: Mesure): number =>
  mesure.indicateurs.filter(({ etat }) => etat !== "a-verifier").length;

/** L'étape que la mesure doit franchir ensuite, ou `null` si elle est effective. */
export const etapeSuivante = (mesure: Mesure): Echelon | null =>
  ETAPES_SUIVI[etapeAtteinte(mesure) + 1] ?? null;

export type EntreeJournal = Evenement & { mesure: Mesure };

/**
 * Tous les changements, toutes mesures confondues, du plus récent au plus
 * ancien : ce que cherche celui qui revient voir ce qui a bougé depuis sa
 * dernière visite.
 */
export const journal = (): EntreeJournal[] =>
  MESURES.flatMap((mesure) =>
    mesure.historique.map((evenement) => ({ ...evenement, mesure })),
  ).sort((a, b) => b.date.localeCompare(a.date));
