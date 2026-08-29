"use client";

import { s, sx } from "@/lib/poc/style";
import { usePoc } from "@/lib/poc/use-poc";
import { Ruban, Sigle } from "./logo";
import { Accueil } from "./views/accueil";
import { Signaler } from "./views/signaler";
import { Observatoire } from "./views/observatoire";
import { Vote } from "./views/vote";
import { Campagne } from "./views/campagne";
import { Bilan } from "./views/bilan";
import { Moderation } from "./views/moderation";

export function PocSamaPanier() {
  const v = usePoc();

  return (
    <div className="charte" style={s("min-height:100vh; background:var(--fond); color:var(--noir); font-family:var(--font-corps),Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased; font-variant-numeric:tabular-nums;")}>
      <div style={s("background:var(--noir); color:rgba(255,255,255,.82); font-size:12.5px; text-align:center; padding:7px 16px;")}>
        Prototype de démonstration — toutes les données affichées sont fictives et
        explicitement identifiées comme telles (critère de recette 16.8).
      </div>

      <Ruban hauteur="8px" />

      <header style={s("position:sticky; top:0; z-index:20; background:rgba(244,245,244,.95); backdrop-filter:blur(8px); border-bottom:1px solid var(--bordure);")}>
        <div style={s("max-width:1180px; margin:0 auto; padding:13px 20px; display:flex; align-items:center; gap:14px; flex-wrap:wrap;")}>
          <div style={s("display:flex; align-items:center; gap:10px;")}>
            <span style={s("font-size:20px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.02em;")}>
              {v.nomPlateforme}
            </span>
            <Sigle />
            <span style={s("font-size:10px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--tertiaire); border:1px solid var(--bordure); border-radius:4px; padding:3px 6px;")}>
              POC
            </span>
          </div>
          <nav style={s("display:flex; gap:5px; margin-left:auto; flex-wrap:wrap;")}>
            {v.tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={tab.on}
                style={sx("border-radius:var(--r-bouton); padding:9px 15px; font-size:13.5px; font-weight:700; cursor:pointer; min-height:52px;", {
                  background: tab.bg,
                  color: tab.fg,
                })}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main style={s("max-width:1180px; margin:0 auto; padding:26px 20px 70px;")}>
        {v.view === "accueil" && <Accueil v={v} />}
        {v.view === "signaler" && <Signaler v={v} />}
        {v.view === "observatoire" && <Observatoire v={v} />}
        {v.view === "vote" && <Vote v={v} />}
        {v.view === "campagne" && <Campagne v={v} />}
        {v.view === "bilan" && <Bilan v={v} />}
        {v.view === "moderation" && <Moderation v={v} />}
      </main>

      <footer style={s("background:var(--noir); color:rgba(255,255,255,.6);")}>
        <Ruban hauteur="6px" />
        <div style={s("max-width:1180px; margin:0 auto; padding:26px 20px; display:flex; gap:16px; align-items:center; justify-content:space-between; flex-wrap:wrap; font-size:13px;")}>
          <span style={s("display:flex; align-items:center; gap:12px; flex-wrap:wrap;")}>
            <Sigle sombre />
            <span>
              {v.nomPlateforme} — prototype de démonstration · données fictives · Yombal&Co
            </span>
          </span>
          <span>
            Méthodologie · Charte de contribution · Droit de réponse · Protection des données
          </span>
        </div>
      </footer>
    </div>
  );
}
