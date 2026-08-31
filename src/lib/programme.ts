/**
 * Le programme de la tournée médiatique, écrit une seule fois.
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

export type Jour = { jour: string; ton: Ton; rendezVous: RendezVous[] };

export const PROGRAMME: Jour[] = [
  {
    jour: "Lundi",
    ton: "vert",
    rendezVous: [
      { canal: "Xalaat TV", format: "Matinale" },
      { canal: "2STV", format: "Direct", heure: "22h" },
    ],
  },
  {
    jour: "Mardi",
    ton: "jaune",
    rendezVous: [
      { canal: "Al Jazeera", format: "Documentaire sur la vie chère" },
      { canal: "Média 18", format: "Matinale", heure: "dès 12h" },
    ],
  },
  {
    jour: "Jeudi",
    ton: "jaune",
    rendezVous: [{ canal: "Instagram", format: "Live" }],
  },
  {
    jour: "Vendredi",
    ton: "vert",
    rendezVous: [{ canal: "TikTok", format: "Live avec Pape Gaye US" }],
  },
  {
    jour: "Samedi",
    ton: "rouge",
    rendezVous: [{ canal: "X", format: "Space sur la vie chère" }],
  },
];

/** « 2STV — Direct, 22h » : la forme d'une ligne quand rien ne peut être mis en page. */
export const ligneRendezVous = ({ canal, format, heure }: RendezVous): string =>
  `${canal} — ${format}${heure ? `, ${heure}` : ""}`;

/** L'adresse publique de la campagne. */
export const SITE = "https://yombal.co";

export const VERROUILLAGE = "#30JoursPourLeJustePrix";
