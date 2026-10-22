import { dateCourte, nomDuJour, type Ton } from "@/lib/programme";
import { CHRONOLOGIE, DOCUMENTS } from "@/lib/memorandum";
import { s, sx } from "@/lib/poc/style";

/**
 * La clôture de la campagne, en tête de la timeline des actes.
 *
 * Les trente jours sont terminés : ce qui s'est fait en dernier ouvre la
 * colonne, comme l'acte en cours le faisait. La forme est celle de l'acte 1 —
 * un rail, un point par jour — pour que la suite se lise comme la même
 * histoire, et la carte mène au mémorandum lui-même.
 */

const COULEUR: Record<Ton, string> = {
  vert: "var(--vert)",
  jaune: "var(--jaune)",
  rouge: "var(--rouge)",
};

const TITRE_POLICE = "font-family:var(--font-titre),var(--font-corps),sans-serif;";

const CARTE =
  "background:var(--carte); border:var(--trait-fin) solid var(--bordure);" +
  " border-radius:var(--r-carte);";

const ETAPE = "position:relative; padding:0 0 20px 28px;";

const RAIL =
  "position:absolute; left:5px; top:17px; bottom:0; width:1.5px;" +
  " background:var(--gris-clair); border-radius:1px;";

const POINT =
  "position:absolute; left:0; top:5px; width:11px; height:11px;" +
  " border-radius:999px; box-shadow:0 0 0 3px var(--carte);";

const JOUR =
  TITRE_POLICE +
  " font-size:12.5px; font-weight:800; letter-spacing:.1em; text-transform:uppercase;" +
  " color:var(--noir); line-height:1.35;";

const DATE =
  "margin-left:7px; font-weight:600; font-size:12px; letter-spacing:.02em;" +
  " text-transform:none; color:var(--tertiaire);";

export function Memorandum() {
  const pdf = DOCUMENTS[0];

  return (
    <section style={s("width:100%;")}>
      <div style={s(CARTE + " padding:26px 28px; animation:jp-monte .8s cubic-bezier(.16,1,.3,1) 1.2s both;")}>
        <span style={s("display:inline-flex; align-items:center; gap:8px; border:var(--trait) solid var(--noir); border-radius:999px; padding:7px 14px; " + TITRE_POLICE + " font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; background:var(--jaune); color:var(--noir);")}>
          <span
            aria-hidden="true"
            style={s("width:8px; height:8px; border-radius:999px; background:var(--vert); display:block;")}
          />
          Clôture · mémorandum
        </span>

        <h2 style={s("margin:16px 0 0; " + TITRE_POLICE + " font-size:clamp(21px,3.4vw,27px); font-weight:800; letter-spacing:-.025em; line-height:1.15; color:var(--noir); text-wrap:pretty;")}>
          Les citoyens ont parlé, aux autorités d&apos;agir
        </h2>
        <p style={s("margin:10px 0 0; font-size:16px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
          Au terme des 30 jours, nous remettons aux autorités le bilan de la
          mobilisation et nos recommandations contre la vie chère.
        </p>

        <h3 style={s("margin:26px 0 0; padding-bottom:10px; border-bottom:var(--trait) solid var(--noir); font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--noir);")}>
          Fin de campagne
        </h3>

        <ol style={s("margin:18px 0 0; padding:0; list-style:none;")}>
          {CHRONOLOGIE.map(({ date, ton, etapes }, i) => {
            const dernier = i === CHRONOLOGIE.length - 1;
            return (
              <li key={date} style={sx(ETAPE, { paddingBottom: dernier ? 0 : undefined })}>
                {dernier ? null : <span aria-hidden="true" style={s(RAIL)} />}
                <span aria-hidden="true" style={sx(POINT, { background: COULEUR[ton] })} />

                <div style={s(JOUR)}>
                  {nomDuJour(date)}
                  <time dateTime={date} style={s(DATE)}>
                    {dateCourte(date)}
                  </time>
                </div>

                <ul style={s("margin:9px 0 0; padding:0; list-style:none; display:flex; flex-direction:column; gap:8px;")}>
                  {etapes.map(({ titre, detail }) => (
                    <li key={titre} style={s("line-height:1.45; text-wrap:pretty;")}>
                      <span style={s(TITRE_POLICE + " font-size:15px; font-weight:700; letter-spacing:-.01em; color:var(--noir);")}>
                        {titre}
                      </span>{" "}
                      <span style={s("font-size:14.5px; color:var(--texte-3);")}>
                        {detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>

        <div style={s("margin-top:22px; display:flex; align-items:center; gap:10px 18px; flex-wrap:wrap;")}>
          <a
            href="/memorandum"
            style={s("display:inline-flex; align-items:center; min-height:42px; padding:0 18px; border:var(--trait) solid var(--noir); border-radius:var(--r-bouton); background:var(--vert); color:#fff; " + TITRE_POLICE + " font-size:14px; font-weight:800; text-decoration:none;")}
          >
            Lire le mémorandum →
          </a>
          <a
            href={pdf.href}
            target="_blank"
            rel="noopener noreferrer"
            style={s("font-size:13.5px; font-weight:700; color:var(--vert); text-decoration:underline;")}
          >
            Télécharger le PDF · {pdf.poids}
          </a>
        </div>

        <p style={s("margin:22px 0 0; padding-top:16px; border-top:1px solid var(--bordure-claire); " + TITRE_POLICE + " font-size:13.5px; font-weight:700; color:var(--vert);")}>
          Juste prix, mon combat ! · #30JoursPourLeJustePrix
        </p>
      </div>
    </section>
  );
}
