"use client";

import { s, sx } from "@/lib/poc/style";
import type { PocVals } from "@/lib/poc/use-poc";
import { Verrouillage } from "../logo";

/* Pastille de la charte : contour noir, angle franc, titre en gras. */
const PASTILLE =
  "display:inline-flex; align-items:center; border:var(--trait) solid var(--noir);" +
  " border-radius:var(--r-pastille); padding:7px 12px;" +
  " font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:13px;" +
  " font-weight:800; letter-spacing:.02em; text-transform:uppercase;";

export function Accueil({ v }: { v: PocVals }) {
  return (
    <div style={s("animation:spIn .25s ease both;")}>
      <div style={s("background:var(--noir); color:#fff; border-radius:var(--r-carte); padding:28px 30px 30px;")}>
        {/* Sur fond sombre, le verrouillage passe en blanc intégral. */}
        <Verrouillage taille="clamp(19px,3.1vw,30px)" trait="2px" sombre />
        <div style={s("display:flex; gap:26px; flex-wrap:wrap; align-items:flex-start; margin-top:20px;")}>
          <div style={s("flex:1; min-width:300px;")}>
            <div style={s("display:flex; gap:10px; align-items:center; flex-wrap:wrap;")}>
              <span style={s(PASTILLE + " background:var(--jaune); color:var(--noir);")}>
                Campagne active
              </span>
              <span style={s("font-size:13px; color:rgba(255,255,255,.68);")}>{v.campDates}</span>
            </div>
            <h1 style={s("margin:16px 0 6px; font-size:31px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.025em; line-height:1.15;")}>
              {v.cibleNom}
            </h1>
            <div style={s("font-size:15.5px; color:rgba(255,255,255,.72);")}>
              {v.cibleCond} · {v.cibleMarque}
            </div>
            <div style={s("margin-top:22px; display:flex; gap:30px; flex-wrap:wrap; align-items:flex-end;")}>
              <div>
                <div style={s("font-size:11px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:rgba(255,255,255,.55);")}>
                  Prix médian observé
                </div>
                <div style={s("margin-top:5px; font-size:38px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.03em;")}>
                  {v.medianeCible}{" "}
                  <span style={s("font-size:16px; font-weight:600; color:rgba(255,255,255,.6);")}>FCFA</span>
                </div>
                <div style={s("font-size:12.5px; color:rgba(255,255,255,.55);")}>{v.medianePeriode}</div>
              </div>
              <div style={s("font-size:30px; color:rgba(255,255,255,.35); padding-bottom:8px;")}>→</div>
              <div>
                <div style={s("font-size:11px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--jaune);")}>
                  Prix citoyen demandé
                </div>
                <div style={s("margin-top:5px; font-size:38px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.03em; color:var(--jaune);")}>
                  {v.seuilCitoyenAff} <span style={s("font-size:16px; font-weight:600; opacity:.7;")}>FCFA</span>
                </div>
                <div style={s("font-size:12.5px; color:rgba(255,255,255,.55);")}>
                  écart {v.ecartAbs} FCFA · {v.ecartPct}
                </div>
              </div>
            </div>
          </div>
          <div style={s("flex:0 0 260px; background:rgba(255,255,255,.08); border-radius:var(--r-carte); padding:20px;")}>
            <div style={s("font-size:11px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:rgba(255,255,255,.55);")}>
              {v.countdownLabel}
            </div>
            <div style={s("margin-top:8px; font-size:33px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.02em;")}>
              {v.countdown}
            </div>
            <div style={s("margin-top:14px; height:12px; background:rgba(255,255,255,.16); border:var(--trait-fin) solid rgba(255,255,255,.45); border-radius:var(--r-pastille); overflow:hidden;")}>
              <div style={sx("height:100%; background:var(--jaune);", { width: v.campProgress })} />
            </div>
            <div style={s("margin-top:8px; font-size:12.5px; color:rgba(255,255,255,.6);")}>{v.campJour}</div>
            <button
              onClick={v.goCampagne}
              style={s("width:100%; margin-top:16px; min-height:54px; border:0; border-radius:var(--r-bouton); background:#fff; color:var(--noir); font-size:15px; font-weight:700; cursor:pointer;")}
            >
              Page officielle de campagne
            </button>
          </div>
        </div>
      </div>

      <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:12px; margin-top:14px;")}>
        {v.compteurs.map((c) => (
          /* Bloc de chiffre : le contour noir et l'angle franc de la charte. */
          <div key={c.label} style={s("background:#fff; border:var(--trait) solid var(--noir); border-radius:var(--r-bloc); padding:15px 16px;")}>
            <div style={s("font-size:10.5px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--tertiaire);")}>
              {c.label}
            </div>
            <div style={sx("margin-top:7px; font-size:28px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.03em;", { color: c.color })}>
              {c.value}
            </div>
            <div style={s("font-size:12.5px; color:var(--texte-3); margin-top:2px; line-height:1.35;")}>{c.sub}</div>
          </div>
        ))}
      </div>

      <div style={s("display:grid; grid-template-columns:minmax(0,1.35fr) minmax(0,1fr); gap:20px; margin-top:26px; align-items:start;")}>
        <div style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:20px 22px;")}>
          <div style={s("display:flex; justify-content:space-between; align-items:baseline; gap:12px;")}>
            <h2 style={s("margin:0; font-size:17px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800;")}>
              Dernières évolutions
            </h2>
            <span style={s("font-size:12.5px; color:var(--tertiaire);")}>mise à jour {v.maj}</span>
          </div>
          <div style={s("display:flex; flex-direction:column; gap:0; margin-top:12px;")}>
            {v.evolutions.map((e) => (
              <div key={e.jour} style={s("display:flex; gap:14px; padding:13px 0; border-top:1px solid var(--bordure-claire);")}>
                <span style={s("flex:0 0 52px; font-size:12px; font-weight:700; color:var(--tertiaire); padding-top:2px;")}>{e.jour}</span>
                <span style={s("flex:1; font-size:14.5px; line-height:1.45; color:var(--texte-2);")}>{e.txt}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={s("display:flex; flex-direction:column; gap:14px;")}>
          <div style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:20px 22px;")}>
            <h2 style={s("margin:0 0 4px; font-size:17px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800;")}>
              Réponses officielles
            </h2>
            <p style={s("margin:0 0 12px; font-size:13px; color:var(--tertiaire);")}>
              Publiées avec leur source et leur date, sans commentaire ajouté.
            </p>
            <div style={s("display:flex; flex-direction:column; gap:10px;")}>
              {v.reponses.map((r) => (
                <div key={r.acteur} style={s("border:1px solid var(--bordure-claire); border-radius:var(--r-bloc); padding:13px 14px;")}>
                  <div style={s("font-size:14px; font-weight:700;")}>{r.acteur}</div>
                  <div style={s("margin-top:5px; font-size:13.5px; line-height:1.45; color:var(--texte-2);")}>{r.extrait}</div>
                  <div style={s("margin-top:7px; font-size:12px; color:var(--tertiaire);")}>{r.source}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:20px 22px;")}>
            <h2 style={s("margin:0 0 12px; font-size:17px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800;")}>
              Accès direct
            </h2>
            <div style={s("display:flex; flex-direction:column; gap:9px;")}>
              <button onClick={v.goSignaler} style={s("width:100%; min-height:54px; border:0; border-radius:var(--r-bouton); background:var(--noir); color:#fff; font-size:14.5px; font-weight:700; cursor:pointer;")}>
                Signaler un prix
              </button>
              <button onClick={v.goCampagne} style={s("width:100%; min-height:54px; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bouton); background:#fff; color:var(--noir); font-size:14.5px; font-weight:600; cursor:pointer;")}>
                Alternatives recommandées
              </button>
              <button onClick={v.goObservatoire} style={s("width:100%; min-height:54px; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bouton); background:#fff; color:var(--noir); font-size:14.5px; font-weight:600; cursor:pointer;")}>
                Méthode et observatoire
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
