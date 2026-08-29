"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  alertes,
  buildSeed,
  COMMUNES,
  DATES,
  EnAttente,
  fmt,
  MOTIFS,
  normalise,
  PDV,
  PointDeVente,
  PRODUITS,
  produitParId,
  Releve,
  stats,
  TYPES,
} from "./data";

export type Vue =
  | "accueil"
  | "signaler"
  | "observatoire"
  | "vote"
  | "campagne"
  | "bilan"
  | "moderation";

export interface Reglages {
  nomPlateforme: string;
  seuilCitoyen: number;
  echantillonMin: number;
  resultatsVoteEnDirect: boolean;
}

export const REGLAGES: Reglages = {
  nomPlateforme: "Yombal",
  seuilCitoyen: 1900,
  echantillonMin: 5,
  resultatsVoteEnDirect: true,
};

interface Etat {
  view: Vue;
  step: number;
  q: string;
  prod: string | null;
  cond: string | null;
  marque: string | null;
  prix: string;
  commune: string;
  pdv: PointDeVente | null;
  dateRel: string;
  photo: boolean;
  note: string;
  regles: boolean;
  envoye: boolean;
  dernier: EnAttente | null;
  releves: Releve[];
  file: EnAttente[];
  fIndex: number;
  motifOuvert: boolean;
  masque: boolean;
  traites: number;
  valides: number;
  rejets: number;
  complements: number;
  engagements: number;
  participations: number;
  engage: boolean;
  participe: boolean;
  phase: "pendant" | "apres";
  vote: string | null;
  votes: Record<string, number>;
  bilanVue: "provisoire" | "definitif";
  mesSignalements: number;
}

function etatInitial(): Etat {
  const seed = buildSeed();
  return {
    view: "accueil", step: 1, q: "", prod: null, cond: null, marque: null, prix: "",
    commune: "Thiès", pdv: null, dateRel: "Aujourd'hui", photo: false, note: "", regles: false,
    envoye: false, dernier: null,
    releves: seed.releves, file: seed.file, fIndex: -1, motifOuvert: false, masque: false,
    traites: 0, valides: 0, rejets: 0, complements: 0,
    engagements: 3184, participations: 0, engage: false, participe: false,
    phase: "pendant", vote: null, votes: { cafe: 1420, boisson: 980, the: 610 },
    bilanVue: "provisoire", mesSignalements: 0,
  };
}

const pill = (on: boolean) => ({
  bg: on ? "var(--vert-tres-clair)" : "#fff",
  border: on ? "var(--vert)" : "var(--bordure)",
});

export function usePoc(reglages: Reglages = REGLAGES) {
  const [st, setSt] = useState<Etat>(etatInitial);
  const patch = useCallback(
    (p: Partial<Etat> | ((s: Etat) => Partial<Etat>)) =>
      setSt((s) => ({ ...s, ...(typeof p === "function" ? p(s) : p) })),
    [],
  );

  const { nomPlateforme: nom, seuilCitoyen: seuil, echantillonMin: echMin } = reglages;
  const voteDirect = reglages.resultatsVoteEnDirect;

  const indexCourant = useCallback((s: Etat) => {
    if (!s.file.length) return -1;
    if (s.fIndex >= 0 && s.fIndex < s.file.length) return s.fIndex;
    let best = 0;
    let bs = -1;
    s.file.forEach((x, i) => {
      const n = alertes(x).length;
      if (n > bs) { bs = n; best = i; }
    });
    return best;
  }, []);

  const decide = useCallback(
    (kind: "valide" | "complement" | "rejet") => {
      setSt((s) => {
        const idx = indexCourant(s);
        const it = idx >= 0 ? s.file[idx] : null;
        if (!it) return s;
        const file = s.file.filter((x) => x !== it);
        const releves = s.releves.slice();
        if (kind === "valide") {
          const p = produitParId(it.prod);
          releves.push({
            id: it.id, prod: it.prod, cond: p.cond, commune: it.commune,
            prix: it.prix, pdv: it.pdv, type: it.type, statut: "valide",
          });
        }
        return {
          ...s, file, releves, fIndex: -1, motifOuvert: false, masque: false,
          traites: s.traites + 1,
          valides: s.valides + (kind === "valide" ? 1 : 0),
          rejets: s.rejets + (kind === "rejet" ? 1 : 0),
          complements: s.complements + (kind === "complement" ? 1 : 0),
        };
      });
    },
    [indexCourant],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (st.view !== "moderation" || !st.file.length) return;
      const k = e.key.toLowerCase();
      if (k === "v") decide("valide");
      else if (k === "c") decide("complement");
      else if (k === "r") patch({ motifOuvert: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [st.view, st.file.length, decide, patch]);

  const submit = useCallback(() => {
    setSt((s) => {
      const p = produitParId(s.prod!);
      const prix = parseInt(s.prix || "0", 10);
      const pdv = s.pdv || PDV[s.commune][0];
      const it: EnAttente = {
        id: 5000 + s.mesSignalements, ref: "SP-" + (24900 + s.mesSignalements),
        prod: p.id, cond: s.cond || p.cond, commune: s.commune, prix,
        pdv: pdv.nom, type: pdv.type, photo: "ok", perso: false, doublon: false,
        recent: true, condOk: true, note: s.note || "",
        contrib: "vous · compte de démonstration",
      };
      return {
        ...s, envoye: true, file: [it, ...s.file], fIndex: -1,
        dernier: it, mesSignalements: s.mesSignalements + 1,
      };
    });
  }, []);

  const setView = useCallback(
    (v: Vue) => () => patch({ view: v, motifOuvert: false }),
    [patch],
  );

  const v = useMemo(() => construire(st, patch, setView, submit, decide, indexCourant, {
    nom, seuil, echMin, voteDirect,
  }), [st, patch, setView, submit, decide, indexCourant, nom, seuil, echMin, voteDirect]);

  return v;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function construire(
  st: Etat,
  patch: (p: Partial<Etat> | ((s: Etat) => Partial<Etat>)) => void,
  setView: (v: Vue) => () => void,
  submit: () => void,
  decide: (k: "valide" | "complement" | "rejet") => void,
  indexCourant: (s: Etat) => number,
  cfg: { nom: string; seuil: number; echMin: number; voteDirect: boolean },
) {
  const { nom, seuil, echMin, voteDirect } = cfg;
  const cible = produitParId("cafe");
  const S = (id: string, filtre?: (r: Releve) => boolean) => stats(st.releves, id, filtre);

  const tabs = (
    [
      ["accueil", "Accueil"], ["signaler", "Signaler"], ["observatoire", "Observatoire"],
      ["vote", "Vote"], ["campagne", "Campagne"], ["bilan", "Bilan"], ["moderation", "Modération"],
    ] as [Vue, string][]
  ).map(([k, label]) => {
    const on = st.view === k;
    return {
      key: k,
      label: k === "moderation" && st.file.length ? `${label} · ${st.file.length}` : label,
      on: setView(k),
      bg: on ? "var(--noir)" : "#fff",
      fg: on ? "#fff" : "var(--noir)",
    };
  });

  // --- chiffres partagés de la campagne
  const sc = S("cafe");
  const medCible = sc.med || 0;
  const ecartAbs = Math.max(0, medCible - seuil);
  const ecartPct = medCible ? "+" + Math.round((ecartAbs / seuil) * 100) + " % au-dessus" : "—";
  const recus =
    st.releves.filter((r) => r.prod === "cafe").length +
    st.file.filter((f) => f.prod === "cafe").length;
  const verifies = st.releves.filter((r) => r.prod === "cafe" && r.statut === "valide").length;
  const auSeuil = (() => {
    const set = new Set<string>();
    st.releves
      .filter((r) => r.prod === "cafe" && r.statut === "valide" && r.prix <= seuil)
      .forEach((r) => set.add(r.pdv));
    return set.size;
  })();
  const communesRep = new Set(
    st.releves.filter((r) => r.prod === "cafe" && r.statut === "valide").map((r) => r.commune),
  ).size;
  const apres = st.phase === "apres";
  const pct1 = (x: number) => x.toFixed(1).replace(".", ",") + " %";
  const medAvant = 2520;
  const baisse = pct1(medCible ? ((medAvant - medCible) / medAvant) * 100 : 0);

  const compteurs = [
    { label: "Je m'engage", value: fmt(st.engagements), sub: "intention déclarée", color: "var(--noir)" },
    { label: "J'ai participé", value: apres ? fmt(st.participations) : "—", sub: apres ? "déclaré après les 7 jours" : "ouvert à partir de J8", color: apres ? "var(--vert)" : "var(--tertiaire)" },
    { label: "Communes représentées", value: communesRep + " / 3", sub: "zones pilotes", color: "var(--noir)" },
    { label: "Relevés reçus / vérifiés", value: recus + " / " + verifies, sub: st.file.length + " en attente de contrôle", color: "var(--noir)" },
    { label: "Commerces au prix demandé", value: fmt(auSeuil), sub: "points vérifiés ≤ " + fmt(seuil) + " F", color: auSeuil > 0 ? "var(--vert)" : "var(--tertiaire)" },
    { label: "Réponses officielles", value: "3", sub: "publiées avec leur source", color: "var(--noir)" },
  ];

  const evolutions = [
    { jour: "J4", txt: "Deux boutiques de Thiès affichent désormais le café soluble à 1 890 FCFA, sous le prix citoyen demandé. Médiane des trois communes : " + fmt(medCible) + " FCFA, soit − " + baisse + " depuis la base de référence." },
    { jour: "J3", txt: "L'importateur cité transmet une réponse officielle sur la formation de son prix de revient. Elle est publiée intégralement." },
    { jour: "J2", txt: "Un message attribué à la campagne, annonçant un boycott de trois produits, est démenti : une seule cible à la fois." },
    { jour: "J1", txt: "Ouverture de la semaine de mobilisation. Base de référence figée : " + fmt(medAvant) + " FCFA de médiane, observée du 3 au 16 août." },
  ];
  const reponses = [
    { acteur: "Importateur cité", extrait: "Détaille la structure de son prix de revient et annonce une révision du tarif distributeur au 1er septembre.", source: "Courrier du 14 août, publié intégralement" },
    { acteur: "Association de commerçants détaillants", extrait: "Rappelle que la marge au détail sur ce produit est encadrée par le grossiste et demande que la campagne ne cible pas les boutiques.", source: "Communiqué du 15 août" },
    { acteur: "Direction du commerce intérieur", extrait: "Confirme que le produit n'est pas soumis à homologation et rappelle l'obligation d'affichage des prix.", source: "Note du 16 août" },
  ];

  // --- formulaire de signalement
  const p = st.prod ? produitParId(st.prod) : null;
  const formOuvert = !st.envoye;
  const qs = st.q.toLowerCase();
  const produitsFiltres = PRODUITS.filter((x) =>
    (x.nom + " " + x.cond).toLowerCase().includes(qs),
  ).map((x) => {
    const s = S(x.id);
    return {
      key: x.id,
      nom: x.nom,
      meta: x.cond + " · " + x.marques.length + " marque(s) au référentiel",
      tag: s.n >= echMin ? "médiane " + fmt(s.med!) + " F" : "échantillon insuffisant",
      tagColor: s.n >= echMin ? "var(--vert)" : "var(--tertiaire)",
      on: () => patch({ prod: x.id, cond: x.cond, marque: x.marques[0], step: 2, prix: "" }),
    };
  });
  const pad = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", "←"].map((k) => ({
    label: k,
    on: () => patch((s) => ({ prix: k === "←" ? s.prix.slice(0, -1) : (s.prix + k).slice(0, 6) })),
  }));
  const condChoices = (p ? p.conds : []).map((c) => ({ label: c, on: () => patch({ cond: c }), ...pill(c === st.cond) }));
  const marqueChoices = (p ? p.marques : []).map((m) => ({ label: m, on: () => patch({ marque: m }), ...pill(m === st.marque) }));
  const communeChoices = COMMUNES.map((c) => ({
    label: c === st.commune ? c + " · détectée" : c,
    on: () => patch({ commune: c, pdv: null }),
    ...pill(c === st.commune),
  }));
  const pdvChoices = (PDV[st.commune] || []).map((x) => ({
    nom: x.nom, type: x.type, on: () => patch({ pdv: x }),
    bg: st.pdv && st.pdv.nom === x.nom ? "var(--vert-tres-clair)" : "#fff",
    border: st.pdv && st.pdv.nom === x.nom ? "var(--vert)" : "var(--bordure)",
  }));
  const dateChoices = DATES.map((d) => ({ label: d, on: () => patch({ dateRel: d }), ...pill(d === st.dateRel) }));

  const prixNum = parseInt(st.prix || "0", 10);
  const condQty = (() => {
    if (!st.cond) return p ? p.qty : 0;
    const m = st.cond.match(/([\d,.]+)\s*(g|kg|cl|L|ml)/i);
    if (!m) return p ? p.qty : 0;
    const val = parseFloat(m[1].replace(",", "."));
    const u = m[2].toLowerCase();
    return u === "kg" ? val * 1000 : u === "l" ? val * 1000 : u === "cl" ? val * 10 : val;
  })();
  const stepNoms: Record<number, string> = {
    1: "Produit", 2: "Prix et conditionnement", 3: "Lieu et date", 4: "Preuve", 5: "Récapitulatif",
  };
  const canNext =
    st.step === 1 ? !!st.prod
    : st.step === 2 ? prixNum > 0 && !!st.cond && !!st.marque
    : st.step === 3 ? !!st.pdv
    : st.step === 4 ? st.photo
    : st.regles;
  const blocages: Record<number, string> = {
    2: "Renseigne le conditionnement, la marque et le prix.",
    3: "Choisis un point de vente.",
    4: "La photo est obligatoire : sans preuve, le signalement n'est pas exploitable.",
    5: "Accepte les règles de contribution pour envoyer.",
  };
  const recap = p
    ? [
        { label: "Produit", value: p.nom },
        { label: "Marque", value: st.marque || "—" },
        { label: "Conditionnement", value: st.cond || "—" },
        { label: "Prix relevé", value: fmt(prixNum) + " FCFA" },
        { label: "Prix normalisé", value: condQty ? fmt((prixNum / condQty) * 1000) + " F/" + (p.unit === "g" ? "kg" : "L") : "—" },
        { label: "Point de vente", value: (st.pdv ? st.pdv.nom + " · " + st.pdv.type : "—") + " · " + st.commune },
        { label: "Date du relevé", value: st.dateRel },
        { label: "Preuve", value: st.photo ? "photo jointe · 210 Ko" : "manquante" },
      ]
    : [];
  const d = st.dernier;
  const dStats = d ? S(d.prod, (r) => r.commune === d.commune) : null;
  const suiteEnvoi = d
    ? [
        { label: "Référence", value: d.ref },
        { label: "Statut", value: "En attente de vérification" },
        { label: "Position dans la file", value: "1 sur " + st.file.length },
        { label: "Délai médian de traitement", value: "4 h 10 (démo)" },
      ]
    : [];
  const compRelatif =
    d && dStats && dStats.n >= echMin
      ? "À titre indicatif et sous réserve de validation : ce prix se situe " +
        Math.abs(Math.round(((d.prix - dStats.med!) / dStats.med!) * 100)) + " % " +
        (d.prix > dStats.med! ? "au-dessus" : "en dessous") +
        " de la médiane vérifiée de " + d.commune + " (" + fmt(dStats.med!) + " FCFA, " + dStats.n +
        " relevés). Cette comparaison n'est pas une publication."
      : "L'échantillon vérifié de cette commune est encore insuffisant pour situer ton relevé. Aucune comparaison n'est publiée.";

  // --- observatoire
  const evoSeed: Record<string, [number, number]> = {
    cafe: [2.1, 6.4], lait: [0.4, 2.2], huile: [-0.8, 1.1], riz: [0.2, 0.9],
    sucre: [1.3, 3.6], savon: [0, 1.4], boisson: [0.6, 2.8], the: [1.9, 5.2],
  };
  const obsRows = PRODUITS.map((x) => {
    const s = S(x.id);
    const suffisant = s.n >= echMin;
    const e = evoSeed[x.id];
    return {
      key: x.id, nom: x.nom, cond: x.cond, bg: x.id === "cafe" ? "var(--vert-tres-clair)" : "#fff",
      mediane: suffisant ? fmt(s.med!) + " F" : "—",
      minmax: suffisant ? fmt(s.min!) + " – " + fmt(s.max!) : "échantillon insuffisant",
      unitaire: suffisant ? normalise(x, s.med!) : "—",
      evo7: suffisant ? (e[0] > 0 ? "+" : "") + e[0].toFixed(1).replace(".", ",") + " %" : "—",
      evo30: suffisant ? (e[1] > 0 ? "+" : "") + e[1].toFixed(1).replace(".", ",") + " % sur 30 j" : "",
      evoColor: e[0] > 1 ? "var(--rouge)" : e[0] > 0 ? "var(--jaune-texte)" : "var(--vert)",
      ech: s.n + " relevés",
      echColor: suffisant ? "var(--noir)" : "var(--rouge)",
      dernier: suffisant ? "dernier il y a 1 j" : "sous le seuil de " + echMin,
    };
  });
  const barre = (s: ReturnType<typeof S>, nomCol: string) => {
    const pct = s.n ? Math.min(Math.round((s.med! / 3200) * 100), 100) : 2;
    return {
      key: nomCol, nom: nomCol, w: Math.max(pct, 2) + "%",
      color: s.n < echMin ? "var(--gris-clair)" : s.med! > seuil * 1.2 ? "var(--rouge)" : s.med! > seuil ? "var(--jaune)" : "var(--vert)",
      detail: s.n >= echMin ? fmt(s.med!) + " F · " + s.n + " relevés" : "échantillon insuffisant (" + s.n + ")",
    };
  };
  const parCommune = COMMUNES.map((c) => barre(S("cafe", (r) => r.commune === c), c));
  const parType = TYPES.map((t) => barre(S("cafe", (r) => r.type === t), t));
  const corrections = [
    { date: "16 août", txt: "Trois relevés de café soluble à Dakar reclassés : conditionnement 200 g déclaré comme 100 g. Médiane Dakar recalculée.", ref: "SP-24788 · 3 relevés" },
    { date: "14 août", txt: "Un relevé de lait en poudre dépublié à la demande du contributeur, une donnée personnelle apparaissait sur le ticket.", ref: "SP-24763" },
    { date: "11 août", txt: "Correction de la période de référence de l'observatoire : 30 jours glissants au lieu de 30 jours calendaires.", ref: "méthode v1.2" },
  ];

  // --- vote
  const voteDefs = [
    { id: "cafe", cat: "Épicerie sèche", criteres: ["Hausse documentée sur 14 jours de relevés", "Trois alternatives vérifiées disponibles", "Produit non vital"], hausse: "+18 %" },
    { id: "boisson", cat: "Boissons", criteres: ["Hausse documentée sur 21 jours", "Deux alternatives vérifiées", "Produit non vital"], hausse: "+11 %" },
    { id: "the", cat: "Épicerie sèche", criteres: ["Hausse documentée sur 14 jours", "Échantillon encore limité hors Dakar", "Produit non vital"], hausse: "+9 %" },
  ];
  const totalVotes = Object.values(st.votes).reduce((a, b) => a + b, 0);
  const voteOptions = voteDefs.map((vd) => {
    const s = S(vd.id);
    const choisi = st.vote === vd.id;
    const votes = st.votes[vd.id];
    return {
      key: vd.id, cat: vd.cat, nom: produitParId(vd.id).nom, cond: produitParId(vd.id).cond,
      criteres: vd.criteres, hausse: vd.hausse,
      mediane: s.n >= echMin ? fmt(s.med!) + " F" : "insuffisant",
      showResult: voteDirect || !!st.vote,
      votes: fmt(votes), pct: Math.round((votes / totalVotes) * 100) + "%",
      barColor: choisi ? "var(--vert)" : "var(--gris-clair)",
      border: choisi ? "var(--vert)" : "var(--bordure)",
      disabled: !!st.vote,
      btnLabel: choisi ? "✓ Ton vote" : st.vote ? "Vote enregistré ailleurs" : "Voter pour ce produit",
      btnBg: choisi ? "var(--vert)" : st.vote ? "var(--bordure-claire)" : "var(--noir)",
      btnFg: choisi ? "#fff" : st.vote ? "var(--desactive-texte)" : "#fff",
      cursor: st.vote ? "default" : "pointer",
      on: () => {
        if (!st.vote)
          patch((s2) => ({ vote: vd.id, votes: { ...s2.votes, [vd.id]: s2.votes[vd.id] + 1 } }));
      },
    };
  });

  // --- série de prix J-14 → J7
  const avantVals = [2480, 2470, 2495, 2510, 2505, 2520, 2530, 2515, 2525, 2540, 2535, 2520, 2510, 2500];
  const depart = 2500;
  const pendantVals: number[] = [];
  for (let i = 1; i <= 7; i++) pendantVals.push(Math.round((depart + (medCible - depart) * (i / 7)) / 5) * 5);
  const serieVals = avantVals.concat(pendantVals);
  const cMin = 1750, cMax = 2650, cTop = 84;
  const yOf = (x: number) => ((x - cMin) / (cMax - cMin)) * cTop;
  const serie = serieVals.map((x, i) => ({
    key: i, h: yOf(x).toFixed(1) + "%", color: i >= 14 ? "var(--vert)" : "var(--gris-clair)",
    tick: i === 0 ? "J-14" : i === 13 ? "J-1" : i === 14 ? "J1" : i === 20 ? "J7" : "",
  }));

  const faits = [
    { value: fmt(medCible) + " F", label: "Prix médian observé, " + verifies + " relevés vérifiés", color: "var(--rouge)" },
    { value: fmt(seuil) + " F", label: "Prix citoyen demandé", color: "var(--jaune-texte)" },
    { value: fmt(ecartAbs) + " F", label: "Écart absolu · " + ecartPct, color: "var(--noir)" },
    { value: fmt(auSeuil), label: "Commerces vérifiés au prix demandé", color: "var(--vert)" },
  ];
  const journal = [
    { jour: "J4", titre: "Deux commerces passent sous le prix demandé", txt: "Thiès : 1 890 FCFA relevé et vérifié dans deux boutiques de quartier. Médiane des trois communes en baisse de 2,1 % sur sept jours.", color: "var(--vert)" },
    { jour: "J3", titre: "Réponse de l'importateur publiée", txt: "Le courrier est publié intégralement, avec sa date et sa source. Aucune estimation de perte n'est produite ni commentée.", color: "var(--noir)" },
    { jour: "J2", titre: "Démenti d'une information trompeuse", txt: "Un message annonçant un boycott simultané de trois produits circule sur WhatsApp. La campagne ne cible qu'un produit à la fois.", color: "var(--rouge)" },
    { jour: "J1", titre: "Lancement de la semaine de mobilisation", txt: "Base de référence figée : médiane, échantillon, alternatives et conditions d'arrêt publiés avant le lancement.", color: "var(--noir)" },
  ];
  const issues = [
    { issue: "Victoire", regle: "Le prix médian atteint " + fmt(seuil) + " FCFA et s'y maintient 14 jours. Clôture, surveillance et publication du résultat.", color: "var(--vert)" },
    { issue: "Résultat partiel", regle: "Baisse réelle mais seuil non atteint : négociation ou prolongation courte, soumise à décision du comité.", color: "var(--jaune-texte)" },
    { issue: "Absence de résultat", regle: "Aucune baisse durable : réorientation, prolongation motivée ou clôture sans succès, publiée comme telle.", color: "var(--rouge)" },
    { issue: "Données insuffisantes", regle: "Échantillon ou preuve trop faible : suspension sans conclure ni au succès ni à l'échec.", color: "var(--texte-3)" },
  ];
  const cibleParKg = (medCible / cible.qty) * 1000;
  const alternatives = [
    { nom: "Café Touba local, sachet 200 g", prix: 2700, qty: 200, detail: "circuit court vérifié", statut: "Vérifié le 15 août · 6 points de vente" },
    { nom: "Sachet format familial 200 g", prix: 3700, qty: 200, detail: "même marque, conditionnement plus avantageux", statut: "Vérifié le 14 août · 11 points de vente" },
    { nom: "Marque concurrente, bocal 100 g", prix: 2000, qty: 100, detail: "conditionnement identique, comparaison directe", statut: "Vérifié le 16 août · 9 points de vente" },
    { nom: "Achat groupé de quartier, 12 bocaux 100 g", prix: 1750, qty: 100, detail: "commande à 12 foyers minimum", statut: "Déclaré · 2 groupes actifs" },
  ].map((a) => {
    const parKg = (a.prix / a.qty) * 1000;
    const eco = cibleParKg ? Math.round((1 - parKg / cibleParKg) * 100) : 0;
    return {
      key: a.nom, nom: a.nom, eco: (eco >= 0 ? "− " : "+ ") + Math.abs(eco) + " %",
      detail: fmt(a.prix) + " F · " + fmt(parKg) + " F/kg · " + a.detail,
      statut: a.statut,
    };
  });
  const kit = [
    { nom: "Affiche officielle", fmt: "A4 PDF" },
    { nom: "Visuel carré", fmt: "1080×1080" },
    { nom: "Format vertical", fmt: "1080×1920" },
    { nom: "Message prêt à partager", fmt: "fr / wo" },
    { nom: "QR code vers cette page", fmt: "SVG" },
  ];

  // --- bilan
  const provisoire = st.bilanVue === "provisoire";
  const bilanTabs = (
    [["provisoire", "Bilan provisoire · J7"], ["definitif", "Bilan définitif · J21"]] as const
  ).map(([k, label]) => {
    const on = st.bilanVue === k;
    return {
      key: k, label, on: () => patch({ bilanVue: k }),
      bg: on ? "var(--noir)" : "#fff", fg: on ? "#fff" : "var(--noir)",
    };
  });
  const relPendant = 34 + st.valides;
  const bilanRows = [
    { label: "Prix médian", precaution: "médiane des relevés validés comparables", avant: fmt(medAvant) + " F", pendant: fmt(medCible) + " F", apres: provisoire ? "en cours" : "2 060 F", apresColor: provisoire ? "var(--tertiaire)" : "var(--jaune-texte)" },
    { label: "Prix minimum – maximum", precaution: "bornes observées, ne pas généraliser", avant: "2 290 – 2 760 F", pendant: fmt(sc.min!) + " – " + fmt(sc.max!) + " F", apres: provisoire ? "en cours" : "1 850 – 2 480 F", apresColor: provisoire ? "var(--tertiaire)" : "var(--noir)" },
    { label: "Relevés validés / rejetés", precaution: "période de 7 jours, hors relevés en attente", avant: "61 / 7 sur 14 j", pendant: relPendant + " / " + st.rejets, apres: provisoire ? "en cours" : "52 / 6 sur 14 j", apresColor: provisoire ? "var(--tertiaire)" : "var(--noir)" },
    { label: "Commerces au prix demandé", precaution: "validité limitée dans le temps", avant: "1", pendant: fmt(auSeuil), apres: provisoire ? "en cours" : "7", apresColor: provisoire ? "var(--tertiaire)" : "var(--vert)" },
    { label: "Engagements", precaution: "mesure d'intention", avant: "1 210", pendant: fmt(st.engagements), apres: "—", apresColor: "var(--tertiaire)" },
    { label: "Participations déclarées", precaution: "donnée déclarative", avant: "—", pendant: "—", apres: provisoire ? "ouvert à J8" : fmt(Math.max(st.participations, 1946)), apresColor: provisoire ? "var(--tertiaire)" : "var(--vert)" },
    { label: "Communes représentées", precaution: "signaler les zones absentes", avant: "3 / 3", pendant: communesRep + " / 3", apres: provisoire ? "en cours" : "3 / 3", apresColor: "var(--noir)" },
  ];
  const limites = [
    "Les relevés proviennent de contributeurs volontaires : l'échantillon n'est pas représentatif au sens statistique.",
    "Les compteurs d'engagement et de participation sont déclaratifs et ne mesurent aucun volume de ventes.",
    "Aucune perte financière n'est estimée : la plateforme ne dispose d'aucune donnée comptable.",
    "Les zones hors des trois communes pilotes ne sont pas couvertes.",
    provisoire
      ? "Le maintien de la baisse ne pourra être conclu qu'après 14 jours d'observation, soit à J21."
      : "La baisse est mesurée sur 14 jours d'observation post-campagne, sur des conditionnements identiques.",
  ];
  const engagementsObtenus = [
    { txt: "Importateur cité : révision du tarif distributeur annoncée au 1er septembre.", statut: provisoire ? "Annoncé — non vérifiable à ce stade" : "Appliqué — vérifié sur 5 points de vente", color: provisoire ? "var(--jaune-texte)" : "var(--vert)" },
    { txt: "Association de détaillants : affichage systématique du prix au rayon dans son réseau.", statut: provisoire ? "Annoncé" : "Partiellement appliqué", color: "var(--jaune-texte)" },
    { txt: "Sept commerces s'engagent à maintenir le prix demandé pendant un mois.", statut: provisoire ? "3 commerces à J7" : "7 commerces à J21", color: "var(--vert)" },
  ];
  const exports = [
    { nom: "Relevés agrégés par commune", fmt: "CSV" },
    { nom: "Série du prix médian J-14 → J21", fmt: "CSV" },
    { nom: "Bilan complet et méthode", fmt: "PDF" },
  ];

  // --- modération
  const curIdx = indexCourant(st);
  const cur = curIdx >= 0 ? st.file[curIdx] : null;
  let curVals = {
    curNom: "", curCond: "", curPrix: [] as any[], curControles: [] as any[],
    curNote: "", curContrib: "", curPhoto: "", curLieu: "",
    curMasque: false, masqueLabel: "", masqueBg: "#fff",
  };
  if (cur) {
    const cp = produitParId(cur.prod);
    const s = S(cur.prod, (r) => r.commune === cur.commune);
    const al = alertes(cur);
    const controles = [
      { ok: cur.photo === "ok", txt: cur.photo === "ok" ? "Preuve lisible : produit, étiquette et prix concordent" : "Preuve fournie mais floue : lisibilité à confirmer" },
      { ok: cur.condOk, txt: cur.condOk ? "Conditionnement déclaré cohérent avec le prix normalisé" : "Prix normalisé incohérent avec le conditionnement déclaré : format 200 g probable" },
      { ok: !cur.doublon, txt: cur.doublon ? "Hachage perceptuel proche d'un relevé du 12 août : fusionner ou rejeter" : "Aucun doublon détecté" },
      { ok: !cur.perso, txt: cur.perso ? "Donnée personnelle visible sur la preuve : masquage requis avant publication" : "Aucune donnée personnelle visible" },
      { ok: cur.recent, txt: cur.recent ? "Relevé de moins de 7 jours" : "Relevé antérieur à 7 jours : hors médiane courante" },
      { ok: s.n >= echMin, txt: s.n >= echMin ? "Comparaison locale possible : médiane " + fmt(s.med!) + " F sur " + s.n + " relevés" : "Échantillon local insuffisant pour comparer (" + s.n + " relevés)" },
    ];
    curVals = {
      curNom: cp.nom,
      curCond: (cur.cond || cp.cond) + " · " + cur.commune,
      curPrix: [
        { label: "Prix relevé", value: fmt(cur.prix) + " F", color: "var(--noir)" },
        { label: "Prix normalisé", value: normalise(cp, cur.prix), color: cur.condOk ? "var(--noir)" : "var(--rouge)" },
        { label: "Médiane commune", value: s.n >= echMin ? fmt(s.med!) + " F" : "insuffisant", color: "var(--texte-3)" },
        { label: "Alertes", value: al.length ? fmt(al.length) : "aucune", color: al.length ? "var(--rouge)" : "var(--vert)" },
      ],
      curControles: controles.map((c, i) => ({ key: i, mark: c.ok ? "✓" : "!", color: c.ok ? "var(--vert)" : "var(--rouge)", txt: c.txt })),
      curNote: cur.note ? "« " + cur.note + " »" : "Aucun commentaire du contributeur.",
      curContrib: "Contributeur : " + cur.contrib,
      curPhoto: cur.photo === "ok" ? "preuve photo — zoomable" : "preuve photo — netteté douteuse",
      curLieu: cur.pdv + " · " + cur.type + " · nom du commerce visible des seuls modérateurs",
      curMasque: st.masque,
      masqueLabel: st.masque ? "✓ Zone masquée" : "Masquer une donnée personnelle",
      masqueBg: st.masque ? "var(--vert-tres-clair)" : "#fff",
    };
  }
  const file = st.file.map((x, i) => {
    const al = alertes(x);
    return {
      key: x.ref, nom: produitParId(x.prod).nom, ref: x.ref,
      meta: x.commune + " · " + fmt(x.prix) + " F · " + x.type,
      alerte: al.length ? al.length + " alerte" + (al.length > 1 ? "s" : "") : "Contrôle de routine",
      alerteColor: al.length >= 2 ? "var(--rouge)" : al.length === 1 ? "var(--jaune-texte)" : "var(--vert)",
      bg: i === curIdx ? "var(--vert-tres-clair)" : "#fff",
      on: () => patch({ fIndex: i, motifOuvert: false, masque: false }),
    };
  });
  const modStats = [
    { label: "En attente", value: st.file.length, color: "var(--noir)" },
    { label: "Validés (session)", value: st.valides, color: "var(--vert)" },
    { label: "À compléter", value: st.complements, color: "var(--jaune-texte)" },
    { label: "Rejetés", value: st.rejets, color: "var(--rouge)" },
  ];

  return {
    nomPlateforme: nom, maj: "aujourd'hui, 11 h 40", echMin,
    view: st.view, tabs,
    goSignaler: setView("signaler"), goCampagne: setView("campagne"),
    goObservatoire: setView("observatoire"), goModeration: setView("moderation"),

    cibleNom: cible.nom, cibleCond: cible.cond,
    cibleMarque: "marque « Sokham » — fictive, pour la démonstration",
    campDates: "17 – 23 août 2026 · 7 jours", medianeCible: fmt(medCible),
    medianePeriode: verifies + " relevés vérifiés sur 30 jours", seuilCitoyenAff: fmt(seuil),
    ecartAbs: fmt(ecartAbs), ecartPct,
    countdownLabel: apres ? "Campagne terminée" : "Temps restant",
    countdown: apres ? "J+14" : "3 j 11 h", campProgress: apres ? "100%" : "57%",
    campJour: apres ? "phase de contrôle J8 – J21" : "jour 4 sur 7",
    compteurs, evolutions, reponses,

    formOuvert, envoye: st.envoye, step: st.step, stepNom: stepNoms[st.step],
    formProgress: (st.step / 5) * 100 + "%",
    s1: formOuvert && st.step === 1, s2: formOuvert && st.step === 2, s3: formOuvert && st.step === 3,
    s4: formOuvert && st.step === 4, s5: formOuvert && st.step === 5,
    q: st.q, onSearch: (e: { target: { value: string } }) => patch({ q: e.target.value }),
    produitsFiltres, pad,
    prodNom: p ? p.nom + " · " + (st.marque || "") : "",
    condChoices, marqueChoices, communeChoices, pdvChoices, dateChoices,
    prixAffiche: st.prix ? fmt(prixNum) : "0",
    prixUnitaire: condQty && prixNum
      ? "soit " + fmt((prixNum / condQty) * 1000) + " F/" + (p && p.unit === "g" ? "kg" : "L") + " — c'est cette valeur qui rend les prix comparables"
      : "le prix au kilo ou au litre sera calculé automatiquement",
    togglePhoto: () => patch((s) => ({ photo: !s.photo })),
    photoLabel: st.photo ? "✓ Preuve ajoutée" : "Ajouter la photo (obligatoire)",
    photoBorder: st.photo ? "var(--vert)" : "var(--bordure)", photoBg: st.photo ? "var(--vert-tres-clair)" : "var(--fond)",
    note: st.note, onNote: (e: { target: { value: string } }) => patch({ note: e.target.value }),
    recap, toggleRegles: () => patch((s) => ({ regles: !s.regles })),
    reglesCheck: st.regles ? "✓" : "", reglesMark: st.regles ? "var(--vert)" : "var(--gris-clair)",
    reglesFill: st.regles ? "var(--vert)" : "transparent",
    reglesBorder: st.regles ? "var(--vert)" : "var(--bordure)", reglesBg: st.regles ? "var(--vert-tres-clair)" : "#fff",
    next: () => {
      if (!canNext) return;
      if (st.step === 5) submit();
      else patch((s) => ({ step: s.step + 1 }));
    },
    back: () => patch((s) => ({ step: Math.max(1, s.step - 1) })),
    nextLabel: st.step === 5 ? "Envoyer le signalement" : "Continuer",
    nextDisabled: !canNext, nextBg: canNext ? "var(--noir)" : "var(--bordure-claire)", nextFg: canNext ? "#fff" : "var(--desactive-texte)",
    blocage: canNext ? "" : blocages[st.step] || "",
    restart: () => patch({ envoye: false, step: 1, prod: null, cond: null, marque: null, prix: "", pdv: null, note: "", photo: false, regles: false, dernier: null }),
    suiteEnvoi, compRelatif,
    mesSignalements: st.mesSignalements, mesEnAttente: st.file.filter((x) => x.id >= 5000).length,

    legende: ["Données vérifiées uniquement", "Médiane, pas moyenne", "Prix normalisé au kg / L"],
    obsRows, parCommune, parType, corrections,

    cycleNum: 3, votePeriode: "10 – 13 août 2026",
    voteRegle: voteDirect
      ? "Résultats affichés en direct, selon le paramètre retenu par l'administrateur. Une participation par compte."
      : "Résultats publiés à la clôture du vote, selon le paramètre retenu par l'administrateur. Une participation par compte.",
    voteOptions, totalVotes: fmt(totalVotes),

    campTitre: "Café soluble instantané : 7 jours pour ramener le bocal de 100 g à " + fmt(seuil) + " FCFA",
    campRevendication: "Après quatorze jours d'observation dans trois communes, la médiane vérifiée s'établit à " + fmt(medCible) + " FCFA. La demande citoyenne est un prix de vente au détail de " + fmt(seuil) + " FCFA sur le bocal de 100 g, atteint et maintenu quatorze jours. Trois alternatives vérifiées sont proposées afin que l'action ne repose pas sur la privation.",
    faits,
    methode: "Médiane des relevés validés portant sur le même conditionnement, dans les trois communes pilotes, sur les 30 derniers jours. Les relevés en attente de vérification et les données déclaratives sont exclus du calcul.",
    dernierJour: apres ? "J21" : "J7", serie, seuilY: yOf(seuil).toFixed(1) + "%",
    journal, issues, alternatives, kit,
    engagements: fmt(st.engagements), participations: apres ? fmt(st.participations) : "—",
    participationsSub: apres ? "déclaration ouverte depuis J8" : "ouvert à partir de J8",
    conversion: apres && st.engagements ? Math.round((st.participations / st.engagements) * 100) + " %" : "—",
    actionLabel: apres ? (st.participe ? "✓ Participation déclarée" : "J'ai participé") : st.engage ? "✓ Tu t'es engagé" : "Je m'engage",
    actionBg: apres ? (st.participe ? "var(--vert)" : "var(--jaune)") : "var(--vert)",
    actionFg: apres ? (st.participe ? "#fff" : "var(--noir)") : "#fff",
    actionPrincipale: () => {
      if (apres) {
        if (!st.participe) patch((s) => ({ participe: true, participations: s.participations + 1 }));
      } else if (!st.engage) patch((s) => ({ engage: true, engagements: s.engagements + 1 }));
    },
    phaseLabel: apres ? "Revenir à J4 (pendant la campagne)" : "Simuler J8 — fin de la campagne",
    togglePhase: () => patch((s) => ({ phase: s.phase === "apres" ? "pendant" : "apres", participations: s.phase === "apres" ? 0 : 1945, participe: false })),

    bilanTabs,
    bilanBadge: provisoire ? "Bilan provisoire · publié à J7" : "Bilan définitif · publié à J21",
    bilanBadgeColor: provisoire ? "var(--jaune-texte)" : "var(--vert)",
    bilanTitre: provisoire ? "Baisse réelle, seuil non encore atteint" : "Seuil atteint dans deux communes sur trois",
    decisionTitre: provisoire ? "Résultat partiel — décision différée à J21" : "Résultat partiel — clôture sans revendication de victoire",
    decisionTxt: provisoire
      ? "Le prix médian est passé de " + fmt(medAvant) + " à " + fmt(medCible) + " FCFA, soit une baisse de " + baisse + " sur la semaine, sans atteindre les " + fmt(seuil) + " FCFA demandés. Conformément aux règles publiées avant le lancement, aucune victoire n'est revendiquée : la campagne entre en phase de contrôle de quatorze jours et la décision est différée à J21."
      : "À J21, la médiane s'établit à 2 060 FCFA, au-dessus du prix demandé, mais sept commerces vérifiés maintiennent 1 900 FCFA ou moins. La campagne est clôturée sans revendication de victoire ; le produit reste sous surveillance et pourra être resoumis au vote.",
    decisionBg: provisoire ? "var(--jaune-clair)" : "var(--vert-tres-clair)",
    decisionBorder: provisoire ? "var(--jaune-bordure)" : "var(--vert-bordure)",
    decisionColor: provisoire ? "var(--jaune-texte)" : "var(--vert)",
    bilanRows, limites, engagementsObtenus, exports,

    file, modStats, fileVide: st.file.length === 0, fileNonVide: st.file.length > 0,
    valider: () => decide("valide"), completer: () => decide("complement"),
    rejeter: () => patch({ motifOuvert: true }), motifOuvert: st.motifOuvert,
    motifs: MOTIFS.map((m) => ({ key: m, label: m, on: () => decide("rejet") })),
    toggleMasque: () => patch((s) => ({ masque: !s.masque })),
    ...curVals,
  };
}

export type PocVals = ReturnType<typeof construire>;
