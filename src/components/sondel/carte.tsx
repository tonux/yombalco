"use client";

import { useEtatVeille } from "@/components/sondel/etat";
import { s, sx } from "@/lib/poc/style";
import {
  CHEMIN_VEILLE,
  DATE_VEILLE,
  ETAPES,
  LEGENDE,
  VEILLE,
  type EtatVeille,
} from "@/lib/sondel";

/**
 * La veille dans la colonne du plan d'action, en tête des actes.
 *
 * Un événement daté passe devant des chantiers permanents : l'Acte 2 tiendra
 * encore la semaine prochaine, la veille non. C'est le seul motif de cet
 * ordre — il ne dit pas que la veille compte plus que la pétition, il dit
 * qu'elle se périme plus vite.
 *
 * Contrairement au bandeau, la carte ne disparaît pas après coup : elle bascule
 * sur ce qui reste vrai — la veille a eu lieu, voici ce qu'on en fait. Une
 * campagne dont le plan d'action efface ce qu'elle a mené la veille au soir se
 * rend invérifiable.
 */

const TITRE_POLICE = "font-family:var(--font-titre),var(--font-corps),sans-serif;";

const NUIT = "#0c0c0c";

const CARTE =
  "border-radius:var(--r-carte); padding:26px 28px; color:#fff;" +
  " animation:jp-monte .8s cubic-bezier(.16,1,.3,1) 1.2s both;";

const ETIQUETTE =
  TITRE_POLICE +
  " display:inline-flex; align-items:center; gap:8px; border-radius:999px;" +
  " padding:7px 14px; font-size:11.5px; font-weight:800; letter-spacing:.12em;" +
  " text-transform:uppercase;";

/* Sur fond noir, le blanc pur est réservé au titre ; le corps descend d'un
   cran pour que la hiérarchie tienne sans changer de corps de police. */
const CORPS = "color:rgba(255,255,255,.74);";

export function CarteVeille({ etatInitial }: { etatInitial: EtatVeille }) {
  const etat = useEtatVeille(etatInitial);
  const passee = etat === "apres";
  const enCours = etat === "pendant";

  return (
    <section style={s("width:100%;")}>
      <div style={sx(CARTE, { background: NUIT })}>
        <span
          style={sx(ETIQUETTE, {
            background: enCours ? "var(--rouge)" : "var(--jaune)",
            color: enCours ? "#fff" : "var(--noir)",
          })}
        >
          {enCours ? (
            <span
              aria-hidden="true"
              style={s("width:8px; height:8px; border-radius:999px; background:#fff; display:block; animation:jp-battement 1.4s ease-in-out infinite;")}
            />
          ) : null}
          {enCours
            ? "En ce moment"
            : passee
              ? "Veille accomplie"
              : "Événement · à venir"}
        </span>

        <h2 style={s("margin:16px 0 0; " + TITRE_POLICE + " font-size:clamp(21px,3.4vw,27px); font-weight:800; letter-spacing:-.025em; line-height:1.15; color:#fff; text-wrap:pretty;")}>
          {VEILLE.nom}
        </h2>
        <p style={s("margin:6px 0 0; " + TITRE_POLICE + " font-size:12.5px; font-weight:700; letter-spacing:.22em; text-transform:uppercase; color:var(--jaune);")}>
          {VEILLE.sousTitre}
        </p>

        <p style={s("margin:12px 0 0; font-size:15.5px; line-height:1.6; " + CORPS + " text-wrap:pretty;")}>
          {VEILLE.chapeau}
        </p>

        {/* La date reste écrite au passé comme au futur : c'est elle qu'on
            cherche quand on revient vérifier quand ça s'est tenu. */}
        <p style={s("margin:14px 0 0; " + TITRE_POLICE + " font-size:14px; font-weight:800; letter-spacing:-.01em; color:#fff;")}>
          {DATE_VEILLE}
          <span style={s("font-weight:600; color:rgba(255,255,255,.55);")}>
            {" "}
            · {VEILLE.creneau}
          </span>
        </p>

        {passee ? (
          <>
            <p style={s("margin:16px 0 0; font-size:15px; line-height:1.6; " + CORPS + " text-wrap:pretty;")}>
              Merci à toutes celles et ceux qui ont éteint, allumé une bougie et
              filmé. Les vidéos publiées sous {LEGENDE} restent en ligne : elles
              sont la trace de ce que coûte l&apos;électricité chez nous.
            </p>
            <a
              href={CHEMIN_VEILLE}
              style={s("display:inline-block; margin-top:16px; " + TITRE_POLICE + " font-size:13.5px; font-weight:800; color:var(--jaune); text-decoration:underline;")}
            >
              Revoir l&apos;appel →
            </a>
          </>
        ) : (
          <>
            <h3 style={s("margin:24px 0 0; padding-bottom:10px; border-bottom:var(--trait) solid var(--jaune); font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:#fff;")}>
              Comment participer
            </h3>

            <ol style={s("margin:16px 0 0; padding:0; list-style:none; display:flex; flex-direction:column; gap:12px;")}>
              {ETAPES.map(({ numero, consigne, precision }) => (
                <li
                  key={numero}
                  style={s("display:flex; align-items:flex-start; gap:12px;")}
                >
                  <span
                    aria-hidden="true"
                    style={s("flex:0 0 auto; width:26px; height:26px; border-radius:999px; display:inline-flex; align-items:center; justify-content:center; background:var(--vert); color:#fff; " + TITRE_POLICE + " font-size:13px; font-weight:800;")}
                  >
                    {numero}
                  </span>
                  <span style={s("flex:1; font-size:14.5px; line-height:1.5; color:#fff; text-wrap:pretty;")}>
                    <strong style={s("font-weight:700;")}>{consigne}</strong>
                    {precision ? (
                      <span style={s(CORPS)}> {precision}</span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ol>

            <a
              href={CHEMIN_VEILLE}
              style={s("display:inline-flex; align-items:center; gap:8px; margin-top:20px; min-height:46px; padding:0 20px; border-radius:var(--r-bouton); background:var(--jaune); color:var(--noir); " + TITRE_POLICE + " font-size:14.5px; font-weight:800; text-decoration:none;")}
            >
              {enCours ? "Je participe" : "Tout savoir sur la veille"} →
            </a>
          </>
        )}

        <p style={s("margin:20px 0 0; padding-top:16px; border-top:1px solid rgba(255,255,255,.14); " + TITRE_POLICE + " font-size:13px; font-weight:800; letter-spacing:.02em; color:var(--jaune); text-transform:uppercase; text-wrap:pretty;")}>
          {VEILLE.motDOrdre}
        </p>
      </div>
    </section>
  );
}
