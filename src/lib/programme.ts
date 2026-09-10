/**
 * Le plan d'action de la campagne, écrit une seule fois.
 *
 * Il se lit en actes. L'acte 1 était la tournée médiatique — informer et
 * sensibiliser ; c'est le seul qui soit daté jour par jour, et il est passé.
 * L'acte 2 est ce qui se fait maintenant : quatre actions qui n'ont pas
 * d'horaire mais un ordre, celui de l'affiche.
 *
 * La page d'attente et le courriel de confirmation le montrent tous les deux.
 * Recopié dans les deux fichiers, il finirait par diverger — et un horaire
 * juste sur le site mais faux dans la boîte de réception coûte un rendez-vous
 * manqué, pas une coquille.
 *
 * Les couleurs ne sont pas ici : la page les prend dans la charte
 * (`var(--vert)`), le courriel les écrit en dur, parce qu'un client de
 * messagerie ne lit pas les variables CSS. Seul le ton — la place dans le
 * drapeau — est commun, et c'est lui qui est décrit.
 */

export type Ton = "vert" | "jaune" | "rouge";

export type RendezVous = {
  /** La chaîne ou la plateforme : c'est ce qu'on retient pour nous retrouver. */
  canal: string;
  format: string;
  /** Absente quand l'horaire n'a pas été annoncé. */
  heure?: string;
};

export type Jour = {
  /** La date, en ISO. Le nom du jour en découle — voir `nomDuJour`. */
  date: string;
  ton: Ton;
  rendezVous: RendezVous[];
};

/** Le premier jour de la campagne, celui qui ouvre les trente. */
export const DEBUT = "2026-08-31";

export const PROGRAMME: Jour[] = [
  {
    date: "2026-08-31",
    ton: "vert",
    rendezVous: [
      { canal: "Xalaat TV", format: "Matinale" },
      { canal: "2STV", format: "Direct", heure: "22h" },
    ],
  },
  {
    date: "2026-09-01",
    ton: "jaune",
    rendezVous: [
      { canal: "Al Jazeera", format: "Documentaire sur la vie chère" },
      { canal: "Média 18", format: "Matinale", heure: "dès 12h" },
    ],
  },
  {
    date: "2026-09-03",
    ton: "jaune",
    rendezVous: [{ canal: "Instagram", format: "Live" }],
  },
  {
    date: "2026-09-04",
    ton: "vert",
    rendezVous: [{ canal: "TikTok", format: "Live avec Pape Gaye US" }],
  },
  {
    date: "2026-09-05",
    ton: "rouge",
    rendezVous: [{ canal: "X", format: "Space sur la vie chère" }],
  },
];

/* ---------------------------------------------------------------------------
   Acte 2 — la lutte contre la vie chère
   --------------------------------------------------------------------------- */

/**
 * Une action de l'acte 2.
 *
 * Pas de date : ces quatre actions courent en parallèle sur le reste de la
 * campagne, et leur donner un jour serait promettre un calendrier que
 * l'affiche n'annonce pas. Le numéro, lui, est celui de l'affiche — c'est
 * l'ordre dans lequel on en parle en réunion comme dans les partages.
 */
export type Action = {
  numero: number;
  titre: string;
  /** Ce que l'action recouvre, quand le titre seul ne le dit pas. */
  detail?: string;
  /** L'objectif chiffré, quand l'action en porte un. */
  objectif?: string;
  /** L'endroit où agir, quand il existe déjà. */
  lien?: { texte: string; href: string };
  ton: Ton;
};

export const ACTE_2: { numero: number; titre: string; actions: Action[] } = {
  numero: 2,
  titre: "Lutte contre la vie chère",
  actions: [
    {
      numero: 1,
      titre: "Signalement des abus",
      detail:
        "Chaque hausse constatée est déposée, documentée et transmise aux autorités compétentes.",
      lien: { texte: "Signaler sur yombal.co", href: "/signaler" },
      ton: "vert",
    },
    {
      numero: 2,
      titre: "Thé-réalité — la vie au prix fort",
      detail:
        "Échanges, dans les quartiers, avec les citoyens sur la vie chère et ses conséquences.",
      ton: "jaune",
    },
    {
      numero: 3,
      titre: "Atelier recettes anti-vie chère",
      detail:
        "Cuisiner ensemble des menus complets, sains et tenables sur un budget de tous les jours.",
      objectif: "Moins de 10 000 FCFA",
      ton: "rouge",
    },
    {
      numero: 4,
      titre: "Pétition citoyenne",
      detail:
        "Signez et faites signer pour exiger des mesures concrètes contre la vie chère.",
      objectif: "10 000 signatures",
      lien: {
        texte: "Signer la pétition",
        href: "https://www.kaddu.org/petitions/vie-chere-au-senegal-",
      },
      ton: "vert",
    },
  ],
};

/*
 * Le nom du jour n'est pas écrit à côté de sa date : il en est déduit.
 *
 * Les deux dans les données, c'est la garantie qu'un jour finira par mentir —
 * une date décalée d'un rendez-vous reporté, le nom resté sur l'ancien. Ici,
 * la date est la seule chose à corriger.
 *
 * Tout est lu en UTC : la même chaîne doit donner le même jour sur le serveur
 * qui rend la page, dans le processus qui compose le courriel et dans le
 * navigateur du lecteur, quel que soit son fuseau.
 */
const enFrancais = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", ...options });

const SEMAINE = enFrancais({ weekday: "long" });
const JOUR_MOIS = enFrancais({ day: "numeric", month: "long" });

/* Midi plutôt que minuit : aucune bascule d'heure ne peut faire glisser la
   date d'un jour, quelle que soit la manière dont elle est relue. */
const instant = (iso: string) => new Date(`${iso}T12:00:00Z`);

const capitale = (texte: string) => texte.charAt(0).toUpperCase() + texte.slice(1);

/** « Lundi », « Mardi »… — la capitale est celle d'un début de ligne. */
export const nomDuJour = (iso: string): string =>
  capitale(SEMAINE.format(instant(iso)));

/** « 31 août », « 1er septembre » — le premier du mois est ordinal en français. */
export const dateCourte = (iso: string): string =>
  JOUR_MOIS.format(instant(iso)).replace(/^1 /, "1er ");

/** « 2STV — Direct, 22h » : la forme d'une ligne quand rien ne peut être mis en page. */
export const ligneRendezVous = ({ canal, format, heure }: RendezVous): string =>
  `${canal} — ${format}${heure ? `, ${heure}` : ""}`;

/** L'adresse publique de la campagne. */
export const SITE = "https://yombal.co";

export const VERROUILLAGE = "#30JoursPourLeJustePrix";
