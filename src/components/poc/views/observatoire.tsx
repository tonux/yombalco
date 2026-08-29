"use client";

import { s, sx } from "@/lib/poc/style";
import type { PocVals } from "@/lib/poc/use-poc";

const TH = "padding:12px 16px; font-size:11.5px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--tertiaire);";
const H2 = "font-size:17px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800;";
const LABEL = "font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--tertiaire); margin-bottom:14px;";

function Barres({ titre, lignes }: { titre: string; lignes: PocVals["parCommune"] }) {
  return (
    <div style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:18px 20px 6px;")}>
      <div style={s(LABEL)}>{titre}</div>
      {lignes.map((c) => (
        <div key={c.key} style={s("padding-bottom:15px;")}>
          <div style={s("display:flex; justify-content:space-between; align-items:baseline; font-size:14.5px;")}>
            <strong style={s("font-weight:700;")}>{c.nom}</strong>
            <span style={s("color:var(--texte-3); font-size:13px;")}>{c.detail}</span>
          </div>
          <div style={s("margin-top:7px; height:12px; background:var(--bordure-claire); border:var(--trait-fin) solid var(--noir); border-radius:var(--r-pastille); overflow:hidden;")}>
            <div style={sx("height:100%;", { width: c.w, background: c.color })} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Observatoire({ v }: { v: PocVals }) {
  return (
    <div style={s("animation:spIn .25s ease both;")}>
      <div style={s("display:flex; align-items:flex-end; justify-content:space-between; gap:18px; flex-wrap:wrap; margin-bottom:18px;")}>
        <div>
          <h1 style={s("margin:0 0 6px; font-size:29px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.025em;")}>
            Observatoire des prix
          </h1>
          <p style={s("margin:0; font-size:14.5px; color:var(--texte-3);")}>
            Relevés validés des 30 derniers jours · Dakar, Thiès, Kaolack · mise à jour {v.maj}
          </p>
        </div>
        <div style={s("display:flex; gap:8px; flex-wrap:wrap;")}>
          {v.legende.map((l) => (
            <span key={l} style={s("font-size:12.5px; color:var(--texte-3); border:var(--trait-fin) solid var(--bordure); background:#fff; border-radius:8px; padding:8px 11px;")}>
              {l}
            </span>
          ))}
        </div>
      </div>

      <div style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); overflow-x:auto;")}>
        <table style={s("width:100%; border-collapse:collapse; font-size:14px; min-width:900px;")}>
          <thead>
            <tr style={s("background:var(--bordure-claire);")}>
              <th style={s("text-align:left; " + TH)}>Produit</th>
              <th style={s("text-align:right; " + TH)}>Médiane</th>
              <th style={s("text-align:right; " + TH)}>Min – max</th>
              <th style={s("text-align:right; " + TH)}>Prix normalisé</th>
              <th style={s("text-align:right; " + TH)}>7 j / 30 j</th>
              <th style={s("text-align:right; " + TH)}>Échantillon</th>
            </tr>
          </thead>
          <tbody>
            {v.obsRows.map((r) => (
              <tr key={r.key} style={sx("border-top:1px solid var(--bordure-claire);", { background: r.bg })}>
                <td style={s("padding:13px 16px;")}>
                  <span style={s("display:block; font-weight:600;")}>{r.nom}</span>
                  <span style={s("display:block; font-size:12px; color:var(--tertiaire);")}>{r.cond}</span>
                </td>
                <td style={s("padding:13px 16px; text-align:right; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800;")}>
                  {r.mediane}
                </td>
                <td style={s("padding:13px 16px; text-align:right; color:var(--texte-3);")}>{r.minmax}</td>
                <td style={s("padding:13px 16px; text-align:right; color:var(--texte-3);")}>{r.unitaire}</td>
                <td style={s("padding:13px 16px; text-align:right;")}>
                  <span style={sx("display:block; font-weight:700;", { color: r.evoColor })}>{r.evo7}</span>
                  <span style={s("display:block; font-size:12px; color:var(--tertiaire);")}>{r.evo30}</span>
                </td>
                <td style={s("padding:13px 16px; text-align:right;")}>
                  <span style={sx("display:block; font-weight:600;", { color: r.echColor })}>{r.ech}</span>
                  <span style={s("display:block; font-size:12px; color:var(--tertiaire);")}>{r.dernier}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={s("margin:12px 0 0; font-size:12.5px; color:var(--tertiaire); max-width:840px; line-height:1.5;")}>
        Indicateur de tendance : médiane des relevés validés comparables. Sous {v.echMin} relevés,
        aucun agrégat n&apos;est publié — la mention « échantillon insuffisant » s&apos;affiche à la
        place. Les données déclaratives non vérifiées n&apos;entrent jamais dans ce tableau.
      </p>

      <h2 style={s("margin:32px 0 12px; " + H2)}>
        {v.cibleNom} — comparaison par commune et type de commerce
      </h2>
      <div style={s("display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:16px;")}>
        <Barres titre="Par commune" lignes={v.parCommune} />
        <Barres titre="Par type de commerce" lignes={v.parType} />
      </div>

      <h2 style={s("margin:32px 0 12px; " + H2)}>Historique des corrections</h2>
      <div style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:6px 20px;")}>
        {v.corrections.map((c) => (
          <div key={c.ref} style={s("display:flex; gap:16px; padding:14px 0; border-bottom:1px solid var(--bordure-claire); font-size:14px;")}>
            <span style={s("flex:0 0 92px; color:var(--tertiaire); font-size:13px;")}>{c.date}</span>
            <span style={s("flex:1; line-height:1.45; color:var(--texte-2);")}>{c.txt}</span>
            <span style={s("flex:0 0 auto; font-size:12.5px; color:var(--tertiaire);")}>{c.ref}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
