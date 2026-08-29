/* ===========================================================================
   Référentiels et jeu de données du POC.

   DONNÉES FICTIVES : aucun prix, commerce, contributeur ou réponse ci-dessous
   ne décrit une situation réelle. Le prototype le signale en permanence par la
   bande d'avertissement en tête de page (critère de recette 16.8).
   =========================================================================== */

export type Unite = "g" | "ml";

export interface Produit {
  id: string;
  nom: string;
  cond: string;
  qty: number;
  unit: Unite;
  base: number;
  marques: string[];
  conds: string[];
}

export interface PointDeVente {
  nom: string;
  type: string;
}

export interface Releve {
  id: number;
  prod: string;
  cond: string;
  commune: string;
  prix: number;
  pdv: string;
  type: string;
  statut: "valide";
}

export interface EnAttente {
  id: number;
  ref: string;
  prod: string;
  cond?: string;
  commune: string;
  prix: number;
  pdv: string;
  type: string;
  photo: "ok" | "flou";
  perso: boolean;
  doublon: boolean;
  recent: boolean;
  condOk: boolean;
  note: string;
  contrib: string;
}

export const COMMUNES = ["Dakar", "Thiès", "Kaolack"];

export const TYPES = [
  "Boutique de quartier",
  "Marché",
  "Grande surface",
  "Demi-grossiste",
];

export const PRODUITS: Produit[] = [
  { id: "cafe", nom: "Café soluble instantané", cond: "bocal 100 g", qty: 100, unit: "g", base: 2240, marques: ["Sokham", "Bantaba", "Sans marque"], conds: ["bocal 50 g", "bocal 100 g", "sachet 200 g"] },
  { id: "lait", nom: "Lait en poudre instantané", cond: "sachet 400 g", qty: 400, unit: "g", base: 1620, marques: ["Sokham", "Teranga Lait", "Sans marque"], conds: ["sachet 200 g", "sachet 400 g", "boîte 900 g"] },
  { id: "huile", nom: "Huile de palme raffinée", cond: "bouteille 1 L", qty: 1000, unit: "ml", base: 1290, marques: ["Bantaba", "Sans marque"], conds: ["bouteille 1 L", "bidon 5 L", "bidon 20 L"] },
  { id: "riz", nom: "Riz brisé importé", cond: "sachet 1 kg", qty: 1000, unit: "g", base: 460, marques: ["Sans marque"], conds: ["sachet 1 kg", "sac 5 kg", "sac 25 kg"] },
  { id: "sucre", nom: "Sucre cristallisé", cond: "paquet 1 kg", qty: 1000, unit: "g", base: 665, marques: ["Sokham", "Sans marque"], conds: ["paquet 1 kg", "sac 5 kg"] },
  { id: "savon", nom: "Savon de ménage", cond: "pain 400 g", qty: 400, unit: "g", base: 560, marques: ["Bantaba", "Sans marque"], conds: ["pain 400 g", "pack de 4"] },
  { id: "boisson", nom: "Boisson gazeuse", cond: "bouteille 1,5 L", qty: 1500, unit: "ml", base: 880, marques: ["Sokham", "Bantaba"], conds: ["bouteille 50 cl", "bouteille 1,5 L"] },
  { id: "the", nom: "Thé noir en sachets", cond: "boîte 100 g", qty: 100, unit: "g", base: 940, marques: ["Bantaba", "Sans marque"], conds: ["boîte 50 g", "boîte 100 g"] },
];

export const PDV: Record<string, PointDeVente[]> = {
  Dakar: [
    { nom: "Marché Kermel", type: "Marché" },
    { nom: "Boutique Rue 12, Médina", type: "Boutique de quartier" },
    { nom: "Grande surface Point E", type: "Grande surface" },
  ],
  Thiès: [
    { nom: "Marché central de Thiès", type: "Marché" },
    { nom: "Boutique Cité Ballabey", type: "Boutique de quartier" },
    { nom: "Demi-grossiste Randoulène", type: "Demi-grossiste" },
  ],
  Kaolack: [
    { nom: "Marché de Kaolack", type: "Marché" },
    { nom: "Boutique Médina Baye", type: "Boutique de quartier" },
    { nom: "Grande surface Ndorong", type: "Grande surface" },
  ],
};

export const MOTIFS = [
  "Photo illisible",
  "Photo ne correspond pas au produit",
  "Relevé trop ancien",
  "Doublon",
  "Conditionnement incohérent",
  "Donnée personnelle non masquable",
];

export const DATES = ["Aujourd'hui", "Hier", "Il y a 3 jours"];

/** Générateur pseudo-aléatoire déterministe : le jeu de démonstration est stable. */
function rng(seed: number) {
  let x = seed;
  return () => {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    return x / 0x7fffffff;
  };
}

export function buildSeed(): { releves: Releve[]; file: EnAttente[] } {
  const r = rng(11);
  const fac: Record<string, number> = { Dakar: 1.0, Thiès: 1.06, Kaolack: 1.13 };
  const n: Record<string, number> = { Dakar: 11, Thiès: 8, Kaolack: 6 };
  const releves: Releve[] = [];
  let id = 1;

  PRODUITS.forEach((p) => {
    COMMUNES.forEach((c) => {
      let count = n[c];
      if (p.id === "the") count = c === "Dakar" ? 2 : 1;
      if (p.id === "savon" && c === "Kaolack") count = 3;
      const pdvs = PDV[c];
      for (let i = 0; i < count; i++) {
        const pdv = pdvs[i % pdvs.length];
        let prix = Math.round((p.base * (fac[c] + (r() - 0.5) * 0.13)) / 5) * 5;
        if (p.id === "cafe" && i === 0) prix = Math.round((p.base * 0.82) / 5) * 5;
        releves.push({ id: id++, prod: p.id, cond: p.cond, commune: c, prix, pdv: pdv.nom, type: pdv.type, statut: "valide" });
      }
    });
  });

  const f: Omit<EnAttente, "id" | "ref">[] = [
    { prod: "cafe", commune: "Kaolack", prix: 2900, pdv: "Boutique Médina Baye", type: "Boutique de quartier", photo: "ok", perso: false, doublon: false, recent: true, condOk: true, note: "Le bocal est passé de 2 500 à 2 900 en une semaine.", contrib: "aida_kl · 68 relevés · 94 % validés" },
    { prod: "cafe", commune: "Dakar", prix: 5400, pdv: "Marché Kermel", type: "Marché", photo: "ok", perso: false, doublon: false, recent: true, condOk: false, note: "", contrib: "nouveau_compte · 2 relevés · créé il y a 3 jours" },
    { prod: "boisson", commune: "Thiès", prix: 950, pdv: "Boutique Cité Ballabey", type: "Boutique de quartier", photo: "flou", perso: false, doublon: false, recent: true, condOk: true, note: "Prix affiché au rayon.", contrib: "modou_th · 41 relevés · 88 % validés" },
    { prod: "lait", commune: "Dakar", prix: 1700, pdv: "Grande surface Point E", type: "Grande surface", photo: "ok", perso: true, doublon: false, recent: true, condOk: true, note: "Ticket de caisse joint.", contrib: "anon_dk · 9 relevés · 67 % validés" },
    { prod: "huile", commune: "Kaolack", prix: 1480, pdv: "Marché de Kaolack", type: "Marché", photo: "ok", perso: false, doublon: true, recent: true, condOk: true, note: "", contrib: "sokhna_kl · 122 relevés · 96 % validés" },
    { prod: "the", commune: "Thiès", prix: 1050, pdv: "Demi-grossiste Randoulène", type: "Demi-grossiste", photo: "ok", perso: false, doublon: false, recent: false, condOk: true, note: "Relevé du 2 août, je l'envoie en retard.", contrib: "aissatou_th · 57 relevés · 91 % validés" },
  ];

  const file: EnAttente[] = f.map((x, i) => ({ ...x, id: 4000 + i, ref: "SP-" + (24810 + i) }));
  return { releves, file };
}

export function produitParId(id: string): Produit {
  return PRODUITS.find((p) => p.id === id)!;
}

/** Format des nombres : espace fine insécable remplacée par une espace simple. */
export function fmt(n: number): string {
  return Math.round(n).toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ");
}

export interface Stats {
  n: number;
  med?: number;
  min?: number;
  max?: number;
}

export function stats(
  releves: Releve[],
  prodId: string,
  filtre?: (r: Releve) => boolean,
): Stats {
  const v = releves
    .filter((r) => r.prod === prodId && r.statut === "valide" && (!filtre || filtre(r)))
    .map((r) => r.prix)
    .sort((a, b) => a - b);
  if (!v.length) return { n: 0 };
  const med = v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
  return { n: v.length, med, min: v[0], max: v[v.length - 1] };
}

/** Prix ramené au kilo ou au litre : sans cette normalisation, rien n'est comparable. */
export function normalise(p: Produit, prix: number): string {
  const per = (prix / p.qty) * 1000;
  return fmt(per) + " F/" + (p.unit === "g" ? "kg" : "L");
}

export function alertes(it: EnAttente): string[] {
  const a: string[] = [];
  if (it.photo === "flou") a.push("Netteté de la preuve à confirmer");
  if (!it.condOk) a.push("Conditionnement incohérent avec le prix");
  if (it.doublon) a.push("Doublon d'image probable");
  if (it.perso) a.push("Donnée personnelle visible sur la preuve");
  if (!it.recent) a.push("Relevé antérieur à 7 jours");
  return a;
}
