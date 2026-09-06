/**
 * Les comptes de la campagne sur les réseaux, tenus en un seul endroit.
 *
 * Même raison que pour les liens légaux : un compte ouvert plus tard, ou une
 * poignée qui change, se corrige ici et se propage à toutes les pages. Un
 * réseau listé sur l'accueil mais oublié dans le pied de page donne l'image
 * d'une campagne qu'on ne sait pas où joindre.
 *
 * `poignee` est ce qui s'affiche, `url` ce qui s'ouvre : sur TikTok et
 * Instagram la casse de la poignée n'a pas d'incidence sur l'adresse, mais
 * elle en a sur la lecture — on l'écrit comme le compte la porte.
 */

export type Reseau = {
  /** Sert de clé de rendu et désigne le glyphe à tracer. */
  cle: "x" | "instagram" | "tiktok" | "facebook";
  nom: string;
  poignee: string;
  url: string;
};

export const RESEAUX: Reseau[] = [
  {
    cle: "x",
    nom: "X",
    poignee: "@30JPLJP_SN",
    url: "https://x.com/30JPLJP_SN",
  },
  {
    cle: "instagram",
    nom: "Instagram",
    poignee: "@30jpljp_sn",
    url: "https://www.instagram.com/30jpljp_sn",
  },
  {
    cle: "tiktok",
    nom: "TikTok",
    poignee: "@30JPLJP",
    url: "https://www.tiktok.com/@30JPLJP",
  },
  {
    cle: "facebook",
    nom: "Facebook",
    poignee: "30JPLJPSN",
    url: "https://www.facebook.com/30JPLJPSN",
  },
];

/** Pour les textes légaux, qui citent les comptes en ligne plutôt qu'en boutons. */
export const RESEAUX_EN_TEXTE = RESEAUX.map(
  (r) => `${r.nom} ${r.poignee}`,
).join(" · ");
