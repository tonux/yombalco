import { ACTE_2, type Ton } from "@/lib/programme";
import { s, sx } from "@/lib/poc/style";

/**
 * L'acte 2, tel qu'il a été annoncé sur l'affiche.
 *
 * Il passe avant l'acte 1 dans la colonne : c'est ce qui se fait maintenant,
 * et un visiteur qui arrive aujourd'hui doit lire ce qu'on lui demande de
 * faire avant de lire ce qui a déjà eu lieu. L'acte 1 reste en dessous, comme
 * l'archive de la semaine passée.
 *
 * L'affiche numérote les quatre actions en gros chiffres ; la page garde ce
 * numéro, parce que c'est par lui qu'on les désigne dans les partages
 * (« l'action 4 », la pétition). Il est décoratif pour les lecteurs d'écran :
 * la liste ordonnée le porte déjà.
 *
 * Les tons reprennent les trois couleurs du drapeau, comme sur l'affiche et
 * comme les pastilles de l'acte 1. Aucune information ne repose sur eux.
 */

const COULEUR: Record<Ton, { fond: string; encre: string; bord: string }> = {
  vert: { fond: "var(--vert)", encre: "#fff", bord: "var(--vert)" },
  /* La charte est formelle : le jaune ne porte que du noir. */
  jaune: { fond: "var(--jaune)", encre: "var(--noir)", bord: "var(--noir)" },
  rouge: { fond: "var(--rouge)", encre: "#fff", bord: "var(--rouge)" },
};

const CARTE =
  "background:var(--carte); border:var(--trait-fin) solid var(--bordure);" +
  " border-radius:var(--r-carte);";

const TITRE_POLICE = "font-family:var(--font-titre),var(--font-corps),sans-serif;";

/* Le chiffre est posé dans une gouttière fixe : les quatre titres s'alignent
   sur la même verticale, quelle que soit la largeur du numéro. */
const NUMERO =
  "flex:0 0 auto; width:34px; height:34px; border-radius:var(--r-bloc);" +
  " display:inline-flex; align-items:center; justify-content:center;" +
  TITRE_POLICE +
  " font-size:17px; font-weight:800; letter-spacing:-.02em;";

const ACTION_TITRE =
  TITRE_POLICE +
  " margin:0; font-size:16.5px; font-weight:800; letter-spacing:-.015em;" +
  " line-height:1.25; color:var(--noir); text-wrap:pretty;";

export function ActeDeux() {
  return (
    <section style={s("width:100%;")}>
      <div style={s(CARTE + " padding:26px 28px; animation:jp-monte .8s cubic-bezier(.16,1,.3,1) 1.3s both;")}>
        <span style={s("display:inline-flex; align-items:center; gap:8px; border:var(--trait) solid var(--noir); border-radius:999px; padding:7px 14px; " + TITRE_POLICE + " font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; background:var(--jaune); color:var(--noir);")}>
          <span
            aria-hidden="true"
            style={s("width:8px; height:8px; border-radius:999px; background:var(--rouge); display:block;")}
          />
          Acte {ACTE_2.numero} · en cours
        </span>

        <h2 style={s("margin:16px 0 0; " + TITRE_POLICE + " font-size:clamp(21px,3.4vw,27px); font-weight:800; letter-spacing:-.025em; line-height:1.15; color:var(--noir); text-wrap:pretty;")}>
          {ACTE_2.titre}
        </h2>
        <p style={s("margin:10px 0 0; font-size:16px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
          Après avoir informé et sensibilisé, place à l&apos;action : quatre
          chantiers menés en parallèle jusqu&apos;au bout des trente jours.
        </p>

        <h3 style={s("margin:26px 0 0; padding-bottom:10px; border-bottom:var(--trait) solid var(--noir); font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--noir);")}>
          Les quatre actions
        </h3>

        <ol style={s("margin:18px 0 0; padding:0; list-style:none; display:flex; flex-direction:column; gap:16px;")}>
          {ACTE_2.actions.map(({ numero, titre, detail, objectif, lien, ton }) => {
            const teinte = COULEUR[ton];
            return (
              <li
                key={numero}
                style={s("display:flex; align-items:flex-start; gap:14px;")}
              >
                <span
                  aria-hidden="true"
                  style={sx(NUMERO, {
                    background: teinte.fond,
                    color: teinte.encre,
                    border: `var(--trait) solid ${teinte.bord}`,
                  })}
                >
                  {numero}
                </span>

                <div style={s("flex:1; min-width:0;")}>
                  <h4 style={s(ACTION_TITRE)}>{titre}</h4>

                  {detail ? (
                    <p style={s("margin:5px 0 0; font-size:14.5px; line-height:1.55; color:var(--texte-3); text-wrap:pretty;")}>
                      {detail}
                    </p>
                  ) : null}

                  {/* L'objectif chiffré est ce qui reste en tête d'une action :
                      « 10 000 signatures », « moins de 10 000 FCFA ». Il est
                      sorti du paragraphe pour se lire d'un coup d'œil. */}
                  {objectif ? (
                    <span style={s("display:inline-block; margin-top:8px; padding:4px 10px; border-radius:var(--r-pastille); background:var(--vert-tres-clair); border:1px solid var(--vert-bordure); " + TITRE_POLICE + " font-size:12px; font-weight:800; letter-spacing:.02em; color:var(--vert-fonce);")}>
                      Objectif · {objectif}
                    </span>
                  ) : null}

                  {/* Un lien qui sort du site s'ouvre à côté : la page
                      d'attente est un point de repère qu'on ne veut pas
                      faire perdre à quelqu'un parti signer ailleurs.
                      `display:block` le pose sous la pastille d'objectif
                      plutôt qu'à sa suite, sur une ligne à lui. */}
                  {lien ? (
                    <a
                      href={lien.href}
                      {...(lien.href.startsWith("http")
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      style={s("display:block; width:fit-content; margin-top:8px; font-size:13.5px; font-weight:700; color:var(--vert); text-decoration:underline;")}
                    >
                      {lien.texte} →
                    </a>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>

        <p style={s("margin:22px 0 0; padding-top:16px; border-top:1px solid var(--bordure-claire); " + TITRE_POLICE + " font-size:13.5px; font-weight:700; color:var(--vert);")}>
          Ensemble, on agit · #30JoursPourLeJustePrix
        </p>
      </div>
    </section>
  );
}
