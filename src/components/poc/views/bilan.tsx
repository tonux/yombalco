"use client";

import { s, sx } from "@/lib/poc/style";
import type { PocVals } from "@/lib/poc/use-poc";

const TH = "padding:12px 18px; font-size:11.5px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--tertiaire);";
const CARTE = "background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:20px 22px;";
const H2 = "margin:0 0 12px; font-size:16px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800;";

export function Bilan({ v }: { v: PocVals }) {
  return (
    <div style={s("animation:spIn .25s ease both;")}>
      <div style={s("display:flex; align-items:flex-end; justify-content:space-between; gap:18px; flex-wrap:wrap; margin-bottom:20px;")}>
        <div>
          <div style={sx("font-size:11px; font-weight:700; letter-spacing:.1em; text-transform:uppercase;", { color: v.bilanBadgeColor })}>
            {v.bilanBadge}
          </div>
          <h1 style={s("margin:10px 0 6px; font-size:29px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.025em;")}>
            {v.bilanTitre}
          </h1>
          <p style={s("margin:0; font-size:14.5px; color:var(--texte-3);")}>
            {v.cibleNom} · {v.cibleCond} · cycle {v.cycleNum}
          </p>
        </div>
        <div style={s("display:flex; gap:8px;")}>
          {v.bilanTabs.map((b) => (
            <button
              key={b.key}
              onClick={b.on}
              style={sx("min-height:52px; padding:0 16px; border-radius:var(--r-bouton); font-size:13.5px; font-weight:700; cursor:pointer;", {
                background: b.bg, color: b.fg,
              })}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <div style={sx("border-radius:var(--r-carte); padding:22px 24px;", {
        background: v.decisionBg, border: `var(--trait-fin) solid ${v.decisionBorder}`,
      })}>
        <div style={sx("font-size:11.5px; font-weight:700; letter-spacing:.1em; text-transform:uppercase;", { color: v.decisionColor })}>
          Décision
        </div>
        <div style={sx("margin-top:8px; font-size:23px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.02em;", { color: v.decisionColor })}>
          {v.decisionTitre}
        </div>
        <p style={s("margin:10px 0 0; font-size:15px; line-height:1.55; color:var(--texte-2); max-width:900px;")}>
          {v.decisionTxt}
        </p>
      </div>

      <div style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); margin-top:16px; overflow-x:auto;")}>
        <table style={s("width:100%; border-collapse:collapse; font-size:14px; min-width:760px;")}>
          <thead>
            <tr style={s("background:var(--bordure-claire);")}>
              <th style={s("text-align:left; " + TH)}>Indicateur</th>
              <th style={s("text-align:right; " + TH)}>Avant · J-14 à J-1</th>
              <th style={s("text-align:right; " + TH)}>Pendant · J1 à J7</th>
              <th style={s("text-align:right; " + TH)}>Après · J8 à J21</th>
            </tr>
          </thead>
          <tbody>
            {v.bilanRows.map((r) => (
              <tr key={r.label} style={s("border-top:1px solid var(--bordure-claire);")}>
                <td style={s("padding:13px 18px;")}>
                  <span style={s("display:block; font-weight:600;")}>{r.label}</span>
                  <span style={s("display:block; font-size:12px; color:var(--tertiaire);")}>{r.precaution}</span>
                </td>
                <td style={s("padding:13px 18px; text-align:right; color:var(--texte-3);")}>{r.avant}</td>
                <td style={s("padding:13px 18px; text-align:right; font-weight:700;")}>{r.pendant}</td>
                <td style={sx("padding:13px 18px; text-align:right; font-weight:600;", { color: r.apresColor })}>
                  {r.apres}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:16px; margin-top:22px;")}>
        <div style={s(CARTE)}>
          <h2 style={s(H2)}>Limites des données</h2>
          <ul style={s("margin:0; padding-left:18px; font-size:13.5px; line-height:1.6; color:var(--texte-2);")}>
            {v.limites.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
        <div style={s(CARTE)}>
          <h2 style={s(H2)}>Engagements obtenus</h2>
          <div style={s("display:flex; flex-direction:column; gap:11px;")}>
            {v.engagementsObtenus.map((e) => (
              <div key={e.txt} style={s("border:1px solid var(--bordure-claire); border-radius:var(--r-bloc); padding:12px 13px;")}>
                <div style={s("font-size:13.5px; font-weight:600; line-height:1.4;")}>{e.txt}</div>
                <div style={sx("margin-top:5px; font-size:12px; font-weight:700;", { color: e.color })}>{e.statut}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={s(CARTE)}>
          <h2 style={s(H2)}>Données publiées</h2>
          <div style={s("display:flex; flex-direction:column; gap:8px;")}>
            {v.exports.map((x) => (
              <div key={x.nom} style={s("display:flex; align-items:center; justify-content:space-between; gap:10px; border:1px solid var(--bordure-claire); border-radius:var(--r-bloc); padding:11px 12px; font-size:13.5px;")}>
                <span style={s("font-weight:600;")}>{x.nom}</span>
                <span style={s("font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:11px; color:var(--tertiaire);")}>
                  {x.fmt}
                </span>
              </div>
            ))}
          </div>
          <p style={s("margin:12px 0 0; font-size:12px; color:var(--tertiaire); line-height:1.5;")}>
            Agrégats seulement : aucune donnée permettant d&apos;identifier un contributeur
            n&apos;est publiée.
          </p>
        </div>
      </div>
    </div>
  );
}
