import { dateCourte, nomDuJour, PROGRAMME, type Ton } from "@/lib/programme";
import { s, sx } from "@/lib/poc/style";

/**
 * L'acte 1, tel qu'il a été mené.
 *
 * Il est passé : la tournée médiatique s'est tenue du 31 août au 5 septembre.
 * Il reste affiché, sous l'acte 2, parce qu'une campagne qui efface ce
 * qu'elle a annoncé la semaine d'avant ne peut plus être prise au mot — et
 * parce que ces rendez-vous sont ce qui a rempli le bilan de la mobilisation.
 *
 * La semaine se lit comme une timeline, pas comme une pile de cartes : un rail
 * vertical, un point par jour, les rendez-vous en dessous. C'est la forme qui
 * supporte le mieux l'ajout, et les actes suivants s'y couleront s'ils sont un
 * jour datés. Chaque rendez-vous met la chaîne en avant — c'est ce qu'on
 * retient pour nous retrouver — puis le format, puis l'heure à droite.
 *
 * Les pastilles reprennent les trois couleurs du drapeau, comme la publication
 * d'origine. Elles ne portent aucune information à elles seules — le jour est
 * toujours écrit — donc elles restent décoratives pour les lecteurs d'écran.
 */

const COULEUR: Record<Ton, string> = {
  vert: "var(--vert)",
  jaune: "var(--jaune)",
  rouge: "var(--rouge)",
};

const CARTE =
  "background:var(--carte); border:var(--trait-fin) solid var(--bordure);" +
  " border-radius:var(--r-carte);";

/* Chaque jour est une étape : le point et le rail vivent dans la gouttière de
   28 px ouverte à gauche du texte. */
const ETAPE = "position:relative; padding:0 0 20px 28px;";

const RAIL =
  "position:absolute; left:5px; top:17px; bottom:0; width:1.5px;" +
  " background:var(--gris-clair); border-radius:1px;";

/* Le halo blanc autour du point détache celui-ci du rail qui passe dessous. */
const POINT =
  "position:absolute; left:0; top:5px; width:11px; height:11px;" +
  " border-radius:999px; box-shadow:0 0 0 3px var(--carte);";

const JOUR =
  "font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:12.5px;" +
  " font-weight:800; letter-spacing:.1em; text-transform:uppercase;" +
  " color:var(--noir); line-height:1.35;";

/* La date suit le jour sans le concurrencer : c'est le nom du jour qu'on
   cherche du regard, la date confirme. Elle garde sa casse — « 31 août » en
   capitales se lirait comme un second titre. */
const DATE =
  "margin-left:7px; font-weight:600; font-size:12px; letter-spacing:.02em;" +
  " text-transform:none; color:var(--tertiaire);";

const CANAL =
  "font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:15px;" +
  " font-weight:700; letter-spacing:-.01em; color:var(--noir);";

const HEURE =
  "margin-left:auto; padding-left:12px; font-size:12.5px; font-weight:700;" +
  " letter-spacing:.06em; color:var(--vert); font-variant-numeric:tabular-nums;" +
  " white-space:nowrap;";

export function Programme() {
  return (
    // Aucune largeur ni marge ici : la colonne qui accueille le programme
    // décide de sa place, en une ou deux colonnes selon l'écran.
    <section style={s("width:100%;")}>
      <div style={s(CARTE + " padding:26px 28px; animation:jp-monte .8s cubic-bezier(.16,1,.3,1) 1.4s both;")}>
        <span style={s("display:inline-flex; align-items:center; gap:8px; border-radius:999px; padding:7px 14px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; background:var(--vert-tres-clair); border:1px solid var(--vert-bordure); color:var(--vert-fonce);")}>
          Acte 1 · accompli
        </span>

        <h2 style={s("margin:16px 0 0; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:clamp(21px,3.4vw,27px); font-weight:800; letter-spacing:-.025em; line-height:1.15; color:var(--noir); text-wrap:pretty;")}>
          Informer et sensibiliser les citoyens
        </h2>
        <p style={s("margin:10px 0 0; font-size:16px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
          Notre plan d&apos;action contre la vie chère a débuté par une étape
          essentielle : informer et sensibiliser les citoyens. Voici les
          rendez-vous qui l&apos;ont portée.
        </p>

        {/* Le filet sous le titre de section ouvre la grille : c'est lui qui
            annonce la suite de lignes, pas une bordure autour de chaque jour. */}
        <h3 style={s("margin:26px 0 0; padding-bottom:10px; border-bottom:var(--trait) solid var(--noir); font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--noir);")}>
          La tournée médiatique
        </h3>

        <ol style={s("margin:18px 0 0; padding:0; list-style:none;")}>
          {PROGRAMME.map(({ date, ton, rendezVous }, i) => (
            <li
              key={date}
              style={sx(ETAPE, {
                // Le dernier jour n'a rien à annoncer en dessous : pas de
                // retombée sous son point, la liste s'arrête net.
                paddingBottom: i === PROGRAMME.length - 1 ? 0 : undefined,
              })}
            >
              {i === PROGRAMME.length - 1 ? null : (
                <span aria-hidden="true" style={s(RAIL)} />
              )}
              <span
                aria-hidden="true"
                style={sx(POINT, { background: COULEUR[ton] })}
              />

              <div style={s(JOUR)}>
                {nomDuJour(date)}
                <time dateTime={date} style={s(DATE)}>
                  {dateCourte(date)}
                </time>
              </div>

              <ul style={s("margin:9px 0 0; padding:0; list-style:none; display:flex; flex-direction:column; gap:8px;")}>
                {rendezVous.map(({ canal, format, heure }) => (
                  <li
                    key={canal + format}
                    style={s("display:flex; align-items:baseline; gap:8px; line-height:1.45; text-wrap:pretty;")}
                  >
                    <span style={s(CANAL)}>{canal}</span>
                    <span style={s("font-size:14.5px; color:var(--texte-3);")}>
                      {format}
                    </span>
                    {heure ? <span style={s(HEURE)}>{heure}</span> : null}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <p style={s("margin:22px 0 0; font-size:15px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
          Sept jours de mobilisation, ce que ça a donné :{" "}
          <a href="/bilan" style={s("font-weight:700; color:var(--vert); text-decoration:underline;")}>
            voir le bilan de la campagne
          </a>
          . Le combat pour le juste prix nous concerne tous !
        </p>

        <p style={s("margin:16px 0 0; padding-top:16px; border-top:1px solid var(--bordure-claire); font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:13.5px; font-weight:700; color:var(--vert);")}>
          30 jours pour informer, dénoncer et agir · #30JoursPourLeJustePrix
        </p>
      </div>
    </section>
  );
}
