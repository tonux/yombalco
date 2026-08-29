"use client";

import { s, sx } from "@/lib/poc/style";
import type { PocVals } from "@/lib/poc/use-poc";

const LABEL = "font-size:11px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--tertiaire);";
const CARTE = "background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:18px 20px;";

export function Vote({ v }: { v: PocVals }) {
  return (
    <div style={s("animation:spIn .25s ease both;")}>
      <div style={s("display:flex; align-items:flex-end; justify-content:space-between; gap:18px; flex-wrap:wrap; margin-bottom:6px;")}>
        <div>
          <h1 style={s("margin:0 0 6px; font-size:29px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.025em;")}>
            Vote citoyen — cycle {v.cycleNum}
          </h1>
          <p style={s("margin:0; font-size:14.5px; color:var(--texte-3);")}>
            Trois produits dont la hausse est suffisamment documentée. Un seul sera ciblé.
          </p>
        </div>
        <div style={s("text-align:right;")}>
          <div style={s("font-size:11.5px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--tertiaire);")}>
            Période de vote
          </div>
          <div style={s("font-size:15px; font-weight:600;")}>{v.votePeriode}</div>
        </div>
      </div>
      <div style={s("background:var(--jaune-clair); border:var(--trait-fin) solid var(--jaune-bordure); border-radius:var(--r-bloc); padding:12px 15px; font-size:13.5px; color:var(--jaune-texte); margin:14px 0 20px;")}>
        {v.voteRegle}
      </div>

      <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:16px;")}>
        {v.voteOptions.map((o) => (
          <div
            key={o.key}
            style={sx("background:#fff; border-radius:var(--r-carte); padding:20px; display:flex; flex-direction:column;", {
              border: `var(--trait-fin) solid ${o.border}`,
            })}
          >
            <div style={s("font-size:11.5px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--tertiaire);")}>
              {o.cat}
            </div>
            <h2 style={s("margin:9px 0 3px; font-size:20px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.02em; line-height:1.25;")}>
              {o.nom}
            </h2>
            <div style={s("font-size:13px; color:var(--tertiaire);")}>{o.cond}</div>
            <div style={s("display:flex; gap:20px; margin-top:16px;")}>
              <div>
                <div style={s(LABEL)}>Médiane</div>
                <div style={s("font-size:22px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.02em;")}>
                  {o.mediane}
                </div>
              </div>
              <div>
                <div style={s(LABEL)}>Hausse 90 j</div>
                <div style={s("font-size:22px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.02em; color:var(--rouge);")}>
                  {o.hausse}
                </div>
              </div>
            </div>
            <div style={s("margin-top:14px; display:flex; flex-direction:column; gap:6px; font-size:13px; color:var(--texte-2);")}>
              {o.criteres.map((c) => (
                <div key={c} style={s("display:flex; gap:9px;")}>
                  <span style={s("color:var(--vert); font-weight:800;")}>✓</span>
                  <span style={s("line-height:1.4;")}>{c}</span>
                </div>
              ))}
            </div>
            <div style={s("margin-top:auto; padding-top:18px;")}>
              {o.showResult && (
                <>
                  <div style={s("display:flex; justify-content:space-between; font-size:13px; color:var(--texte-3);")}>
                    <span>{o.votes} voix</span>
                    <span style={s("font-weight:700; color:var(--noir);")}>{o.pct}</span>
                  </div>
                  <div style={s("margin-top:7px; height:12px; background:var(--bordure-claire); border:var(--trait-fin) solid var(--noir); border-radius:var(--r-pastille); overflow:hidden;")}>
                    <div style={sx("height:100%;", { width: o.pct, background: o.barColor })} />
                  </div>
                </>
              )}
              <button
                onClick={o.on}
                disabled={o.disabled}
                style={sx("width:100%; margin-top:12px; min-height:54px; border-radius:var(--r-bouton); font-size:14.5px; font-weight:700;", {
                  background: o.btnBg, color: o.btnFg, cursor: o.cursor,
                })}
              >
                {o.btnLabel}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:16px; margin-top:22px;")}>
        <div style={s(CARTE)}>
          <div style={s("font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--tertiaire);")}>
            Participation
          </div>
          <div style={s("margin-top:8px; font-size:27px; font-weight:800;")}>
            {v.totalVotes} <span style={s("font-size:14px; font-weight:600; color:var(--tertiaire);")}>votes</span>
          </div>
          <div style={s("font-size:13px; color:var(--texte-3); margin-top:3px;")}>
            une participation par compte · anomalies auditées
          </div>
        </div>
        <div style={s(CARTE)}>
          <div style={s("font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--tertiaire);")}>
            Archivage
          </div>
          <div style={s("margin-top:8px; font-size:14px; line-height:1.5; color:var(--texte-2);")}>
            Nombre de votes, période et produit retenu sont archivés à la clôture, cycle par cycle.
          </div>
        </div>
        <div style={s(CARTE)}>
          <div style={s("font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--tertiaire);")}>
            Clause d&apos;abandon
          </div>
          <div style={s("margin-top:8px; font-size:14px; line-height:1.5; color:var(--texte-2);")}>
            Si les données ou les alternatives sont insuffisantes, la campagne n&apos;est pas lancée,
            même si le vote a désigné un produit.
          </div>
        </div>
      </div>
    </div>
  );
}
