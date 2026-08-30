import { s, sx } from "@/lib/poc/style";

/**
 * Le premier plan d'action, tel qu'il a été annoncé.
 *
 * La page d'attente ne peut encore rien faire faire aux visiteurs ; elle peut
 * en revanche leur dire où nous retrouver cette semaine. Le programme vient
 * donc juste après le formulaire : c'est la seule chose déjà datée sur cette
 * page, elle doit se lire avant la citation qui l'annonçait.
 *
 * La semaine se lit comme une grille de programmes, pas comme une pile de
 * cartes : un filet entre les jours, le jour à gauche, les rendez-vous à
 * droite. Chaque rendez-vous met la chaîne en avant — c'est ce qu'on retient
 * pour nous retrouver — puis le format, puis l'heure alignée à droite.
 *
 * Les pastilles reprennent les trois couleurs du drapeau, comme la publication
 * d'origine. Elles ne portent aucune information à elles seules — le jour est
 * toujours écrit — donc elles restent décoratives pour les lecteurs d'écran.
 */

type Ton = "vert" | "jaune" | "rouge";

type RendezVous = { canal: string; format: string; heure?: string };

const COULEUR: Record<Ton, string> = {
  vert: "var(--vert)",
  jaune: "var(--jaune)",
  rouge: "var(--rouge)",
};

const PROGRAMME: { jour: string; ton: Ton; rendezVous: RendezVous[] }[] = [
  {
    jour: "Lundi",
    ton: "vert",
    rendezVous: [
      { canal: "Xalaat TV", format: "Matinale" },
      { canal: "2STV", format: "Direct", heure: "22h" },
    ],
  },
  {
    jour: "Mardi",
    ton: "jaune",
    rendezVous: [
      { canal: "Al Jazeera", format: "Documentaire sur la vie chère" },
      { canal: "Média 18", format: "Matinale", heure: "dès 12h" },
    ],
  },
  {
    jour: "Jeudi",
    ton: "jaune",
    rendezVous: [{ canal: "Instagram", format: "Live" }],
  },
  {
    jour: "Vendredi",
    ton: "vert",
    rendezVous: [{ canal: "TikTok", format: "Live avec Pape Gaye US" }],
  },
  {
    jour: "Samedi",
    ton: "rouge",
    rendezVous: [{ canal: "X", format: "Space sur la vie chère" }],
  },
];

const CARTE =
  "background:var(--carte); border:var(--trait-fin) solid var(--bordure);" +
  " border-radius:var(--r-carte);";

/* Le jour tient dans une colonne fixe ; les rendez-vous prennent le reste.
   `flex-wrap` remplace la requête média que le style en ligne ne permet pas :
   sous ~360 px, la colonne des rendez-vous passe simplement sous le jour. */
const LIGNE = "display:flex; flex-wrap:wrap; gap:6px 18px; padding:15px 0;";

const JOUR =
  "flex:0 0 104px; display:flex; align-items:center; gap:9px;" +
  " font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:12.5px;" +
  " font-weight:800; letter-spacing:.1em; text-transform:uppercase; color:var(--noir);";

const CANAL =
  "font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:15px;" +
  " font-weight:700; letter-spacing:-.01em; color:var(--noir);";

const HEURE =
  "margin-left:auto; padding-left:12px; font-size:12.5px; font-weight:700;" +
  " letter-spacing:.06em; color:var(--vert); font-variant-numeric:tabular-nums;" +
  " white-space:nowrap;";

export function Programme() {
  return (
    <section style={s("width:100%; max-width:680px; margin:0 auto; padding:0 28px 34px;")}>
      <div style={s(CARTE + " padding:26px 28px; animation:jp-monte .8s cubic-bezier(.16,1,.3,1) 1.4s both;")}>
        <span style={s("display:inline-flex; align-items:center; gap:8px; border-radius:999px; padding:7px 14px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; background:var(--vert-tres-clair); border:1px solid var(--vert-bordure); color:var(--vert-fonce);")}>
          Premier plan d&apos;action
        </span>

        <h2 style={s("margin:16px 0 0; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:clamp(21px,3.4vw,27px); font-weight:800; letter-spacing:-.025em; line-height:1.15; color:var(--noir); text-wrap:pretty;")}>
          Informer et sensibiliser les citoyens
        </h2>
        <p style={s("margin:10px 0 0; font-size:16px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
          Notre plan d&apos;action contre la vie chère débute par une étape
          essentielle : informer et sensibiliser les citoyens.
        </p>

        {/* Le filet sous le titre de section ouvre la grille : c'est lui qui
            annonce la suite de lignes, pas une bordure autour de chaque jour. */}
        <h3 style={s("margin:26px 0 0; padding-bottom:10px; border-bottom:var(--trait) solid var(--noir); font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--noir);")}>
          Au programme
        </h3>

        <ul style={s("margin:0; padding:0; list-style:none;")}>
          {PROGRAMME.map(({ jour, ton, rendezVous }, i) => (
            <li
              key={jour}
              style={sx(LIGNE, {
                // Un seul filet entre deux jours : celui du titre tient le haut,
                // et le dernier jour se termine sur le blanc de la carte.
                borderTop: i === 0 ? undefined : "1px solid var(--bordure-claire)",
              })}
            >
              <div style={s(JOUR)}>
                <span
                  aria-hidden="true"
                  style={sx("width:8px; height:8px; border-radius:999px; display:block; flex:none;", {
                    background: COULEUR[ton],
                  })}
                />
                {jour}
              </div>

              <ul style={s("flex:1 1 240px; margin:0; padding:0; list-style:none; display:flex; flex-direction:column; gap:7px;")}>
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
        </ul>

        <p style={s("margin:22px 0 0; font-size:15px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
          Suivez les rendez-vous, participez aux échanges et partagez le
          programme. Le combat pour le juste prix nous concerne tous !
        </p>

        <p style={s("margin:16px 0 0; padding-top:16px; border-top:1px solid var(--bordure-claire); font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:13.5px; font-weight:700; color:var(--vert);")}>
          30 jours pour informer, dénoncer et agir · #30JoursPourLeJustePrix
        </p>
      </div>
    </section>
  );
}
