"use client";

import { useEffect, useState } from "react";
import { s } from "@/lib/poc/style";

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

const BLOC =
  "min-width:88px; border:var(--trait) solid var(--noir); border-radius:var(--r-bloc);" +
  " background:var(--carte); padding:13px 14px;";

const CHIFFRE =
  "font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:32px;" +
  " font-weight:800; letter-spacing:-.03em; line-height:1; color:var(--vert);" +
  " font-variant-numeric:tabular-nums;";

const LIBELLE =
  "margin-top:6px; font-size:10.5px; font-weight:700; letter-spacing:.11em;" +
  " text-transform:uppercase; color:var(--tertiaire);";

export function CompteARebours({ date }: { date: string }) {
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

  return (
    <div
      role="timer"
      aria-live="off"
      style={s("display:flex; gap:10px; flex-wrap:wrap; justify-content:center;")}
    >
      {UNITES.map(({ cle, libelle }) => (
        <div key={cle} style={s(BLOC)}>
          <div style={s(CHIFFRE)}>
            {reste ? deuxChiffres(reste[cle]) : "—"}
          </div>
          <div style={s(LIBELLE)}>{libelle}</div>
        </div>
      ))}
    </div>
  );
}
