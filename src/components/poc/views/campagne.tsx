"use client";

import { s, sx } from "@/lib/poc/style";
import type { PocVals } from "@/lib/poc/use-poc";
import { Verrouillage } from "../logo";

const CARTE = "background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:20px 22px;";
const H2 = "font-size:17px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800;";

export function Campagne({ v }: { v: PocVals }) {
  return (
    <div style={s("animation:spIn .25s ease both;")}>
      {/* Page officielle : le verrouillage complet, en couleurs sur blanc. */}
      <div style={s("margin-bottom:18px;")}>
        <Verrouillage taille="clamp(20px,3.4vw,34px)" trait="2.5px" />
      </div>
      <div style={s("display:flex; gap:12px; align-items:center; flex-wrap:wrap;")}>
        <span style={s("display:inline-flex; align-items:center; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:13px; font-weight:800; letter-spacing:.02em; text-transform:uppercase; color:var(--vert-fonce); background:var(--vert-tres-clair); border:var(--trait) solid var(--noir); border-radius:var(--r-pastille); padding:7px 12px;")}>
          Page officielle · source unique
        </span>
        <span style={s("font-size:12.5px; color:var(--tertiaire);")}>version 3 · dernière mise à jour {v.maj}</span>
      </div>
      <h1 style={s("margin:14px 0 8px; font-size:34px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.03em; line-height:1.15; max-width:900px; text-wrap:pretty;")}>
        {v.campTitre}
      </h1>
      <p style={s("margin:0 0 22px; font-size:16.5px; line-height:1.55; color:var(--texte-2); max-width:820px; text-wrap:pretty;")}>
        {v.campRevendication}
      </p>

      <div style={s("display:grid; grid-template-columns:minmax(0,1fr) 330px; gap:24px; align-items:start;")}>
        <div style={s("display:flex; flex-direction:column; gap:22px;")}>
          <div style={s(CARTE)}>
            <div style={s("font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--tertiaire);")}>
              Les faits · calculés depuis les relevés validés
            </div>
            <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(130px,1fr)); gap:16px; margin-top:14px;")}>
              {v.faits.map((f) => (
                <div key={f.label}>
                  <div style={sx("font-size:25px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.02em;", { color: f.color })}>
                    {f.value}
                  </div>
                  <div style={s("font-size:13px; color:var(--texte-3); margin-top:2px; line-height:1.35;")}>{f.label}</div>
                </div>
              ))}
            </div>
            <div style={s("margin-top:16px; padding-top:14px; border-top:1px solid var(--bordure-claire); font-size:13px; color:var(--texte-3); line-height:1.55;")}>
              {v.methode}
            </div>
          </div>

          <div style={s(CARTE)}>
            <h2 style={s("margin:0 0 4px; " + H2)}>Prix médian observé, J-14 à {v.dernierJour}</h2>
            <p style={s("margin:0 0 16px; font-size:13px; color:var(--tertiaire);")}>
              Ligne pointillée : prix citoyen demandé ({v.seuilCitoyenAff} FCFA).
            </p>
            <div style={s("position:relative; display:flex; align-items:flex-end; gap:5px; height:190px;")}>
              {v.serie.map((b) => (
                <div key={b.key} style={s("flex:1; display:flex; flex-direction:column; align-items:center; gap:5px; height:100%; justify-content:flex-end;")}>
                  <span style={sx("width:100%; max-width:26px; border-radius:3px 3px 0 0;", { height: b.h, background: b.color })} />
                </div>
              ))}
              <div style={sx("position:absolute; left:0; right:0; border-top:1.5px dashed var(--noir); pointer-events:none;", { bottom: v.seuilY })}>
                <span style={s("position:absolute; right:0; bottom:5px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:11px; font-weight:800; color:var(--noir); background:var(--jaune); border:var(--trait-fin) solid var(--noir); border-radius:var(--r-pastille); padding:2px 7px;")}>
                  prix citoyen {v.seuilCitoyenAff} F
                </span>
              </div>
            </div>
            <div style={s("display:flex; gap:5px; margin-top:6px;")}>
              {v.serie.map((b) => (
                <span key={b.key} style={s("flex:1; text-align:center; font-size:10px; color:var(--tertiaire);")}>
                  {b.tick}
                </span>
              ))}
            </div>
            <div style={s("margin-top:12px; display:flex; gap:16px; font-size:12.5px; color:var(--tertiaire); flex-wrap:wrap;")}>
              <span>■ observation préalable (J-14 à J-1)</span>
              <span style={s("color:var(--vert);")}>■ semaine de campagne (J1 à J7)</span>
            </div>
          </div>

          <div style={s(CARTE)}>
            <h2 style={s("margin:0 0 14px; " + H2)}>Journal quotidien</h2>
            {v.journal.map((j) => (
              <div key={j.jour} style={s("display:flex; gap:16px; padding:13px 0; border-top:1px solid var(--bordure-claire);")}>
                <span style={s("flex:0 0 46px;")}>
                  <span style={sx("display:inline-block; font-size:12px; font-weight:800;", { color: j.color })}>{j.jour}</span>
                </span>
                <span style={s("flex:1;")}>
                  <span style={s("display:block; font-size:14.5px; font-weight:600; line-height:1.4;")}>{j.titre}</span>
                  <span style={s("display:block; margin-top:4px; font-size:13.5px; line-height:1.5; color:var(--texte-3);")}>{j.txt}</span>
                </span>
              </div>
            ))}
          </div>

          <div style={s(CARTE)}>
            <h2 style={s("margin:0 0 4px; " + H2)}>Conditions d&apos;arrêt, publiées avant le lancement</h2>
            <p style={s("margin:0 0 14px; font-size:13px; color:var(--tertiaire);")}>
              Aucune de ces règles ne peut être modifiée en cours de campagne.
            </p>
            <div style={s("display:flex; flex-direction:column; gap:10px;")}>
              {v.issues.map((i) => (
                <div key={i.issue} style={s("display:flex; gap:14px; border:1px solid var(--bordure-claire); border-radius:var(--r-bloc); padding:12px 14px;")}>
                  <span style={sx("flex:0 0 130px; font-size:13.5px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800;", { color: i.color })}>
                    {i.issue}
                  </span>
                  <span style={s("flex:1; font-size:13.5px; line-height:1.45; color:var(--texte-2);")}>{i.regle}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside style={s("display:flex; flex-direction:column; gap:16px;")}>
          <div style={s("background:var(--noir); color:#fff; border-radius:var(--r-carte); padding:20px;")}>
            <div style={s("font-size:11.5px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:rgba(255,255,255,.55);")}>
              Double compteur
            </div>
            <div style={s("margin-top:14px;")}>
              <div style={s("display:flex; justify-content:space-between; align-items:baseline;")}>
                <span style={s("font-size:13.5px; color:rgba(255,255,255,.75);")}>Je m&apos;engage</span>
                <span style={s("font-size:24px; font-weight:800;")}>{v.engagements}</span>
              </div>
              <div style={s("font-size:12px; color:rgba(255,255,255,.5); margin-top:2px;")}>intention déclarée</div>
            </div>
            <div style={s("margin-top:14px; padding-top:14px; border-top:1px solid rgba(255,255,255,.14);")}>
              <div style={s("display:flex; justify-content:space-between; align-items:baseline;")}>
                <span style={s("font-size:13.5px; color:rgba(255,255,255,.75);")}>J&apos;ai participé</span>
                <span style={s("font-size:24px; font-weight:800; color:var(--jaune);")}>{v.participations}</span>
              </div>
              <div style={s("font-size:12px; color:rgba(255,255,255,.5); margin-top:2px;")}>{v.participationsSub}</div>
            </div>
            <div style={s("margin-top:14px; padding-top:14px; border-top:1px solid rgba(255,255,255,.14); display:flex; justify-content:space-between; align-items:baseline;")}>
              <span style={s("font-size:13.5px; color:rgba(255,255,255,.75);")}>Taux de conversion</span>
              <span style={s("font-size:20px; font-weight:800;")}>{v.conversion}</span>
            </div>
            <p style={s("margin:12px 0 0; font-size:12px; line-height:1.5; color:rgba(255,255,255,.62);")}>
              Ces chiffres mesurent une intention et une déclaration. Ils ne mesurent ni les ventes
              ni une perte financière.
            </p>
            <button
              onClick={v.actionPrincipale}
              style={sx("width:100%; margin-top:16px; min-height:54px; border:0; border-radius:var(--r-bouton); font-size:15.5px; font-weight:700; cursor:pointer;", {
                background: v.actionBg, color: v.actionFg,
              })}
            >
              {v.actionLabel}
            </button>
            <button
              onClick={v.togglePhase}
              className="poc-sur-noir"
              style={s("width:100%; margin-top:8px; min-height:52px; border:1px solid rgba(255,255,255,.25); border-radius:var(--r-bouton); background:transparent; color:rgba(255,255,255,.8); font-size:13px; font-weight:600; cursor:pointer;")}
            >
              {v.phaseLabel}
            </button>
          </div>

          <div style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:20px;")}>
            <h2 style={s("margin:0 0 4px; font-size:16px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800;")}>
              Alternatives recommandées
            </h2>
            <p style={s("margin:0 0 12px; font-size:12.5px; color:var(--tertiaire);")}>
              Comparaison au prix normalisé. L&apos;action ne repose pas sur la privation.
            </p>
            <div style={s("display:flex; flex-direction:column; gap:9px;")}>
              {v.alternatives.map((a) => (
                <div key={a.key} style={s("border:1px solid var(--bordure-claire); border-radius:var(--r-bloc); padding:12px 13px;")}>
                  <div style={s("display:flex; justify-content:space-between; gap:10px; align-items:baseline;")}>
                    <span style={s("font-size:14px; font-weight:600; line-height:1.3;")}>{a.nom}</span>
                    <span style={s("font-size:13px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; color:var(--vert); white-space:nowrap;")}>
                      {a.eco}
                    </span>
                  </div>
                  <div style={s("margin-top:4px; font-size:12.5px; color:var(--tertiaire);")}>{a.detail}</div>
                  <div style={s("margin-top:5px; font-size:11.5px; color:var(--tertiaire);")}>{a.statut}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:20px;")}>
            <h2 style={s("margin:0 0 12px; font-size:16px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800;")}>
              Kit numérique
            </h2>
            <div style={s("display:flex; flex-direction:column; gap:8px;")}>
              {v.kit.map((k) => (
                <div key={k.nom} style={s("display:flex; align-items:center; justify-content:space-between; gap:10px; border:1px solid var(--bordure-claire); border-radius:var(--r-bloc); padding:10px 12px; font-size:13.5px;")}>
                  <span style={s("font-weight:600;")}>{k.nom}</span>
                  <span style={s("font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:11px; color:var(--tertiaire);")}>
                    {k.fmt}
                  </span>
                </div>
              ))}
            </div>
            <p style={s("margin:12px 0 0; font-size:12px; color:var(--tertiaire); line-height:1.5;")}>
              Tous les supports reprennent les mêmes chiffres, dates et formulations que cette page.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
