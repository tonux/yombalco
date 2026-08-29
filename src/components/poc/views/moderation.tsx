"use client";

import { s, sx } from "@/lib/poc/style";
import type { PocVals } from "@/lib/poc/use-poc";

export function Moderation({ v }: { v: PocVals }) {
  return (
    <div style={s("animation:spIn .25s ease both;")}>
      <div style={s("display:flex; align-items:flex-end; justify-content:space-between; gap:16px; flex-wrap:wrap; margin-bottom:18px;")}>
        <div>
          <h1 style={s("margin:0 0 6px; font-size:29px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.025em;")}>
            File de modération
          </h1>
          <p style={s("margin:0; font-size:14.5px; color:var(--texte-3);")}>
            Aucun relevé n&apos;est publié sans décision humaine · raccourcis V / C / R
          </p>
        </div>
        <div style={s("display:flex; gap:22px; flex-wrap:wrap;")}>
          {v.modStats.map((m) => (
            <div key={m.label}>
              <div style={s("font-size:11.5px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--tertiaire);")}>
                {m.label}
              </div>
              <div style={sx("font-size:21px; font-weight:800;", { color: m.color })}>{m.value}</div>
            </div>
          ))}
        </div>
      </div>

      {v.fileVide && (
        <div style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:48px 24px; text-align:center;")}>
          <div style={s("font-size:17px; font-weight:700;")}>File vide</div>
          <p style={s("margin:8px 0 18px; font-size:14px; color:var(--texte-3);")}>
            Tous les signalements en attente ont été traités. Les indicateurs ont été recalculés.
          </p>
          <button onClick={v.goObservatoire} style={s("min-height:54px; padding:0 20px; border:0; border-radius:var(--r-bouton); background:var(--noir); color:#fff; font-size:14.5px; font-weight:700; cursor:pointer;")}>
            Voir l&apos;observatoire recalculé
          </button>
        </div>
      )}

      {v.fileNonVide && (
        <div style={s("display:grid; grid-template-columns:minmax(240px,300px) minmax(320px,1fr); gap:20px; align-items:start;")}>
          <div style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); overflow:hidden;")}>
            {v.file.map((q) => (
              <button
                key={q.key}
                onClick={q.on}
                className="poc-liste"
                style={sx("display:block; width:100%; text-align:left; padding:13px 15px; border:0; border-bottom:1px solid var(--bordure-claire); cursor:pointer; color:var(--noir);", {
                  background: q.bg,
                })}
              >
                <div style={s("display:flex; align-items:center; justify-content:space-between; gap:8px;")}>
                  <span style={sx("font-size:10.5px; font-weight:700; letter-spacing:.08em; text-transform:uppercase;", { color: q.alerteColor })}>
                    {q.alerte}
                  </span>
                  <span style={s("font-size:11.5px; color:var(--tertiaire);")}>{q.ref}</span>
                </div>
                <div style={s("margin-top:5px; font-size:14px; font-weight:600; line-height:1.3;")}>{q.nom}</div>
                <div style={s("font-size:12.5px; color:var(--tertiaire);")}>{q.meta}</div>
              </button>
            ))}
          </div>

          <div style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:20px;")}>
            <div style={s("display:grid; grid-template-columns:minmax(150px,210px) minmax(260px,1fr); gap:20px; align-items:start;")}>
              <div>
                <div style={s("border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bloc); height:186px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; background-image:repeating-linear-gradient(135deg, rgba(10,10,10,.05) 0 8px, transparent 8px 16px); position:relative; overflow:hidden;")}>
                  <span style={s("font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:11px; color:var(--tertiaire); text-align:center; padding:0 12px; line-height:1.5;")}>
                    {v.curPhoto}
                  </span>
                  {v.curMasque && (
                    <span style={s("position:absolute; left:22%; top:38%; width:34%; height:16%; background:var(--noir); border-radius:3px;")} />
                  )}
                </div>
                <button
                  onClick={v.toggleMasque}
                  style={sx("width:100%; margin-top:9px; min-height:52px; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bouton); color:var(--noir); font-size:13px; font-weight:600; cursor:pointer;", {
                    background: v.masqueBg,
                  })}
                >
                  {v.masqueLabel}
                </button>
                <div style={s("margin-top:10px; font-size:12.5px; color:var(--texte-3); line-height:1.5;")}>{v.curLieu}</div>
              </div>
              <div>
                <div style={s("display:flex; align-items:baseline; gap:10px; flex-wrap:wrap;")}>
                  <h2 style={s("margin:0; font-size:20px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.02em;")}>
                    {v.curNom}
                  </h2>
                  <span style={s("font-size:13px; color:var(--tertiaire);")}>{v.curCond}</span>
                </div>
                <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(125px,1fr)); gap:10px; margin-top:14px;")}>
                  {v.curPrix.map((p) => (
                    /* Bloc de chiffre : contour noir, angle franc. */
                    <div key={p.label} style={s("background:#fff; border:var(--trait) solid var(--noir); border-radius:var(--r-bloc); padding:11px 12px;")}>
                      <div style={s("font-size:10.5px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--tertiaire);")}>
                        {p.label}
                      </div>
                      <div style={sx("margin-top:4px; font-size:17px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.02em;", { color: p.color })}>
                        {p.value}
                      </div>
                    </div>
                  ))}
                </div>
                <div style={s("margin-top:16px; display:flex; flex-direction:column; gap:8px;")}>
                  {v.curControles.map((c) => (
                    <div key={c.key} style={s("display:flex; gap:11px; align-items:flex-start; font-size:13.5px;")}>
                      <span style={sx("flex:0 0 18px; font-weight:800; line-height:1.4;", { color: c.color })}>{c.mark}</span>
                      <span style={s("flex:1; line-height:1.45; color:var(--texte-2);")}>{c.txt}</span>
                    </div>
                  ))}
                </div>
                <div style={s("margin-top:14px; font-size:13.5px; color:var(--texte-2); line-height:1.5;")}>{v.curNote}</div>
                <div style={s("margin-top:9px; font-size:12.5px; color:var(--tertiaire);")}>{v.curContrib}</div>
              </div>
            </div>

            <div style={s("display:flex; gap:10px; flex-wrap:wrap; margin-top:20px; padding-top:18px; border-top:1px solid var(--bordure-claire);")}>
              <button onClick={v.valider} style={s("flex:1; min-width:150px; min-height:54px; border:0; border-radius:var(--r-bouton); background:var(--vert); color:#fff; font-size:15px; font-weight:700; cursor:pointer;")}>
                Valider <span style={s("opacity:.7; font-weight:600;")}>(V)</span>
              </button>
              <button onClick={v.completer} style={s("flex:1; min-width:150px; min-height:54px; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bouton); background:#fff; color:var(--jaune-texte); font-size:15px; font-weight:700; cursor:pointer;")}>
                À compléter <span style={s("opacity:.6; font-weight:600;")}>(C)</span>
              </button>
              <button onClick={v.rejeter} style={s("flex:1; min-width:150px; min-height:54px; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bouton); background:#fff; color:var(--rouge); font-size:15px; font-weight:700; cursor:pointer;")}>
                Rejeter <span style={s("opacity:.6; font-weight:600;")}>(R)</span>
              </button>
            </div>

            {v.motifOuvert && (
              <div style={s("margin-top:14px; border:1px solid var(--bordure-claire); border-radius:var(--r-bloc); padding:14px;")}>
                <div style={s("font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--tertiaire);")}>
                  Motif de rejet — enregistré au journal
                </div>
                <div style={s("display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;")}>
                  {v.motifs.map((m) => (
                    <button
                      key={m.key}
                      onClick={m.on}
                      className="poc-motif"
                      style={s("padding:10px 14px; min-height:52px; font-size:13.5px; font-weight:600; border-radius:var(--r-bouton); background:#fff; color:var(--noir); cursor:pointer;")}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p style={s("margin:14px 0 0; font-size:12.5px; color:var(--tertiaire); line-height:1.5;")}>
              Chaque décision enregistre l&apos;identité interne du modérateur, la date et le motif.
              Une validation déclenche le recalcul des indicateurs de l&apos;observatoire et de la
              campagne.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
