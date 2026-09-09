"use client";

import { useEffect, useState } from "react";
import { s, sx } from "@/lib/poc/style";

/**
 * Le décompte jusqu'à l'ouverture, en quatre blocs.
 *
 * Le temps restant n'est jamais calculé au rendu du serveur : celui-ci et le
 * navigateur ne liraient pas la même seconde et React signalerait une
 * divergence d'hydratation. Tant que le premier `useEffect` n'a pas eu lieu,
 * les blocs affichent un tiret cadratin ; la largeur ne bouge pas parce que les
 * chiffres sont tabulaires et les blocs à largeur minimale fixe.
 */

type Reste = { j: number; h: number; m: number; s: number };

const UNITES = [
  { cle: "j", libelle: "jours" },
  { cle: "h", libelle: "heures" },
  { cle: "m", libelle: "minutes" },
  { cle: "s", libelle: "secondes" },
] as const;

/** Millisecondes par jour, heure, minute — écrites en clair une fois. */
const JOUR = 864e5;
const HEURE = 36e5;
const MINUTE = 6e4;

function restant(cible: number): Reste {
  const d = Math.max(0, cible - Date.now());
  return {
    j: Math.floor(d / JOUR),
    h: Math.floor(d / HEURE) % 24,
    m: Math.floor(d / MINUTE) % 60,
    s: Math.floor(d / 1e3) % 60,
  };
}

const deuxChiffres = (n: number) => String(n).padStart(2, "0");

/**
 * Deux tailles, et une seule mécanique.
 *
 * `grande` est la forme d'origine, posée au milieu d'une page. `compacte` est
 * celle du bandeau de la veille : sur fond noir, dans une barre haute de
 * quelques dizaines de pixels, où quatre blocs cernés de noir disparaîtraient.
 * Elle abandonne le contour et le fond, garde les chiffres tabulaires et le
 * libellé — c'est le décompte qui rétrécit, pas ce qu'il dit.
 */
const MESURES = {
  grande: {
    bloc:
      "min-width:88px; border:var(--trait) solid var(--noir);" +
      " border-radius:var(--r-bloc); background:var(--carte); padding:13px 14px;",
    chiffre: "font-size:32px;",
    libelle: "margin-top:6px; font-size:10.5px;",
    ecart: "gap:10px;",
  },
  compacte: {
    bloc: "min-width:46px; text-align:center;",
    chiffre: "font-size:21px;",
    libelle: "margin-top:2px; font-size:9px;",
    ecart: "gap:12px;",
  },
} as const;

const CHIFFRE =
  "font-family:var(--font-titre),var(--font-corps),sans-serif;" +
  " font-weight:800; letter-spacing:-.03em; line-height:1;" +
  " font-variant-numeric:tabular-nums;";

const LIBELLE =
  "font-weight:700; letter-spacing:.11em; text-transform:uppercase;";

export function CompteARebours({
  date,
  taille = "grande",
  encre = "var(--vert)",
  encreLibelle = "var(--tertiaire)",
}: {
  date: string;
  taille?: keyof typeof MESURES;
  /** L'encre des chiffres : le bandeau de la veille est sur fond noir. */
  encre?: string;
  encreLibelle?: string;
}) {
  const [reste, setReste] = useState<Reste | null>(null);

  useEffect(() => {
    const cible = new Date(date).getTime();
    // Une date illisible ne doit pas figer la page sur un décompte faux : on
    // laisse les tirets plutôt que d'afficher `NaN`.
    if (Number.isNaN(cible)) return;

    setReste(restant(cible));
    const minuterie = setInterval(() => setReste(restant(cible)), 1000);
    return () => clearInterval(minuterie);
  }, [date]);

  const mesure = MESURES[taille];

  return (
    <div
      role="timer"
      aria-live="off"
      style={s(`display:flex; ${mesure.ecart} flex-wrap:wrap; justify-content:center;`)}
    >
      {UNITES.map(({ cle, libelle }) => (
        <div key={cle} style={s(mesure.bloc)}>
          <div style={sx(CHIFFRE + mesure.chiffre, { color: encre })}>
            {reste ? deuxChiffres(reste[cle]) : "—"}
          </div>
          <div style={sx(LIBELLE + mesure.libelle, { color: encreLibelle })}>
            {libelle}
          </div>
        </div>
      ))}
    </div>
  );
}
