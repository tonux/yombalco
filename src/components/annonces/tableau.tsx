import type { CSSProperties } from "react";
import { s, sx } from "@/lib/poc/style";
import { dateCourte } from "@/lib/programme";
import {
  ECHELLE,
  ETAPES_SUIVI,
  MESURES,
  annonceLe,
  echelon,
  etapeAtteinte,
  etapeSuivante,
  indicateursVerifies,
  joursEntre,
  journal,
  statutDe,
  type EtatIndicateur,
  type Mesure,
  type Statut,
} from "@/lib/annonces";

/**
 * Le tableau de bord des annonces, mis en forme.
 *
 * Trois niveaux de lecture, dans l'ordre où on les cherche :
 *
 * 1. les chiffres — combien de mesures, combien appliquées, combien de points
 *    vérifiés ;
 * 2. le parcours — chaque mesure posée dans la colonne de son statut, comme
 *    sur un tableau d'affichage, avec sous chaque statut ce qu'il faut pour
 *    l'atteindre ;
 * 3. le détail — ce qu'on attend, ce qu'on vérifie, d'où vient l'information.
 *
 * Qui ne lit que les deux premiers repart avec la réponse ; qui veut la
 * contester trouve la source dans le troisième.
 *
 * Tout est rendu par le serveur. Les bascules entre téléphone et grand écran
 * vivent dans `globals.css` (préfixe `an-`), seul endroit où une requête média
 * est possible.
 */

const TITRE_POLICE = "font-family:var(--font-titre),var(--font-corps),sans-serif;";

const CARTE =
  "background:var(--carte); border:var(--trait-fin) solid var(--bordure);" +
  " border-radius:var(--r-carte);";

const ETIQUETTE =
  "font-size:11.5px; font-weight:700; letter-spacing:.1em;" +
  " text-transform:uppercase;";

/* Lu par les lecteurs d'écran, invisible à l'œil : le chiffre et son libellé
   visibles suffisent à qui voit la page. */
const MASQUE =
  "position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap;";

const pluriel = (n: number, mot: string) => `${mot}${n > 1 ? "s" : ""}`;

const ilYA = (iso: string, maintenant: number) => {
  const n = joursEntre(iso, maintenant);
  return n === 0 ? "aujourd'hui" : `il y a ${n} ${pluriel(n, "jour")}`;
};

/* ---------------------------------------------------------------------------
   Les couleurs de l'échelle
   --------------------------------------------------------------------------- */

type Teinte = { plein: string; clair: string; bordure: string; texte: string };

const TEINTES: Record<Statut, Teinte> = {
  annonce: { plein: "var(--jaune)", clair: "var(--jaune-clair)", bordure: "var(--jaune-bordure)", texte: "var(--jaune-texte)" },
  decide: { plein: "var(--bleu)", clair: "var(--bleu-clair)", bordure: "var(--bleu-bordure)", texte: "var(--bleu-texte)" },
  "mise-en-oeuvre": { plein: "var(--orange)", clair: "var(--orange-clair)", bordure: "var(--orange-bordure)", texte: "var(--orange-texte)" },
  effectif: { plein: "var(--vert)", clair: "var(--vert-tres-clair)", bordure: "var(--vert-bordure)", texte: "var(--vert-fonce)" },
  retard: { plein: "var(--rouge)", clair: "var(--rouge-clair)", bordure: "var(--rouge-bordure)", texte: "var(--rouge-fonce)" },
};

/** Un point de couleur, toujours accompagné de son libellé ailleurs. */
function Point({ statut, taille = 8 }: { statut: Statut; taille?: number }) {
  return (
    <span
      aria-hidden="true"
      style={sx("display:block; flex:0 0 auto; border-radius:999px;", {
        width: taille,
        height: taille,
        background: TEINTES[statut].plein,
      })}
    />
  );
}

/**
 * La pastille de statut.
 *
 * Le point ne porte jamais seul l'information : le libellé est toujours écrit
 * à côté, pour qui ne distingue pas le jaune de l'orange.
 */
export function Pastille({ statut, style }: { statut: Statut; style?: CSSProperties }) {
  const t = TEINTES[statut];
  return (
    <span
      style={{
        ...sx(
          "display:inline-flex; align-items:center; gap:7px; padding:5px 11px; border-radius:999px; white-space:nowrap; border:1px solid; " +
            TITRE_POLICE +
            " font-size:11.5px; font-weight:800; letter-spacing:.08em; text-transform:uppercase;",
          { background: t.clair, borderColor: t.bordure, color: t.texte },
        ),
        ...style,
      }}
    >
      <Point statut={statut} />
      {echelon(statut).libelle}
    </span>
  );
}

/** Une jauge fine : la part des points vérifiés. Décorative, le compte est écrit à côté. */
function Jauge({ part, couleur = "var(--vert)", fond = "var(--bordure-claire)" }: { part: number; couleur?: string; fond?: string }) {
  return (
    <span aria-hidden="true" style={sx("display:block; height:6px; border-radius:999px; overflow:hidden;", { background: fond })}>
      <span
        style={sx("display:block; height:100%; border-radius:999px;", {
          width: `${Math.round(Math.min(1, Math.max(0, part)) * 100)}%`,
          minWidth: part > 0 ? 6 : 0,
          background: couleur,
        })}
      />
    </span>
  );
}

/* ---------------------------------------------------------------------------
   1. Les chiffres
   --------------------------------------------------------------------------- */

/**
 * Le bloc noir de l'en-tête.
 *
 * Noir sur une page blanche : c'est la première chose que l'œil attrape, et
 * c'est la réponse à la seule question que tout le monde se pose — « alors,
 * c'est fait ? ».
 */
export function Chiffres({ maintenant }: { maintenant: number }) {
  const total = MESURES.length;
  const effectives = MESURES.filter((m) => statutDe(m) === "effectif").length;
  const enRetard = MESURES.filter((m) => statutDe(m) === "retard").length;
  const points = MESURES.reduce((n, m) => n + m.indicateurs.length, 0);
  const verifies = MESURES.reduce((n, m) => n + indicateursVerifies(m), 0);
  const premiere = MESURES.map(annonceLe).sort()[0];
  const jours = premiere ? joursEntre(premiere, maintenant) : 0;

  const CHIFFRE = TITRE_POLICE + " display:block; font-size:clamp(30px,6vw,42px); font-weight:800; letter-spacing:-.04em; line-height:1; font-variant-numeric:tabular-nums;";
  const LIBELLE = "display:block; margin-top:6px; font-size:13px; line-height:1.35; color:rgba(255,255,255,.72); text-wrap:pretty;";
  const CASE = "padding:14px 0; border-top:1px solid rgba(255,255,255,.14);";

  return (
    <section
      aria-label="Les chiffres du tableau"
      style={s("background:var(--noir); color:#fff; border-radius:var(--r-carte); padding:20px 22px 8px;")}
    >
      <span style={s(TITRE_POLICE + " font-size:11px; font-weight:800; letter-spacing:.16em; text-transform:uppercase; color:var(--jaune);")}>
        En un coup d&apos;œil
      </span>

      <dl style={s("margin:12px 0 0; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); column-gap:20px;")}>
        <div style={s(CASE)}>
          <dt style={s(MASQUE)}>Mesures suivies</dt>
          <dd style={s("margin:0;")}>
            <span style={s(CHIFFRE + " color:#fff;")}>{total}</span>
            <span style={s(LIBELLE)}>{pluriel(total, "mesure")} {pluriel(total, "suivie")}</span>
          </dd>
        </div>

        <div style={s(CASE)}>
          <dt style={s(MASQUE)}>Mesures effectives</dt>
          <dd style={s("margin:0;")}>
            <span style={sx(CHIFFRE, { color: effectives ? "var(--vert-bordure)" : "rgba(255,255,255,.4)" })}>
              {effectives}
            </span>
            <span style={s(LIBELLE)}>
              {pluriel(effectives, "effective")} pour les ménages
              {enRetard ? <span style={s("color:var(--rouge-bordure);")}> · {enRetard} en retard</span> : null}
            </span>
          </dd>
        </div>

        <div style={s(CASE)}>
          <dt style={s(MASQUE)}>Points vérifiés</dt>
          <dd style={s("margin:0;")}>
            <span style={s(CHIFFRE + " color:var(--jaune);")}>
              {verifies}
              <span style={s("font-size:.5em; letter-spacing:-.02em; color:rgba(255,255,255,.5);")}> / {points}</span>
            </span>
            <span style={s(LIBELLE)}>{pluriel(verifies, "point")} {pluriel(verifies, "vérifié")}</span>
            <span style={s("display:block; margin-top:8px;")}>
              <Jauge part={points ? verifies / points : 0} couleur="var(--jaune)" fond="rgba(255,255,255,.14)" />
            </span>
          </dd>
        </div>

        <div style={s(CASE)}>
          <dt style={s(MASQUE)}>Jours depuis l&apos;annonce</dt>
          <dd style={s("margin:0;")}>
            <span style={s(CHIFFRE + " color:#fff;")}>J+{jours}</span>
            <span style={s(LIBELLE)}>
              depuis l&apos;annonce du {premiere ? dateCourte(premiere) : "—"}
            </span>
          </dd>
        </div>
      </dl>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   Navigation entre les mesures
   --------------------------------------------------------------------------- */

/** Les puces collées en haut de l'écran, sur téléphone uniquement. */
export function Puces() {
  return (
    <nav
      aria-label="Aller à une mesure"
      className="an-puces"
      style={s("background:rgba(244,245,244,.94); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); border-bottom:1px solid var(--bordure);")}
    >
      <ul className="an-puces-liste" style={s("margin:0; padding:10px 20px; list-style:none; display:flex; gap:8px;")}>
        {MESURES.map((m) => (
          <li key={m.numero} style={s("flex:0 0 auto;")}>
            <a
              href={`#mesure-${m.numero}`}
              style={s("display:inline-flex; align-items:center; gap:7px; min-height:36px; padding:0 13px; border-radius:999px; background:var(--carte); border:1px solid var(--bordure); font-size:13.5px; font-weight:700; color:var(--texte); text-decoration:none; white-space:nowrap;")}
            >
              <Point statut={statutDe(m)} />
              <span style={s("color:var(--tertiaire); font-variant-numeric:tabular-nums;")}>{m.numero}</span>
              {m.titreCourt}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ---------------------------------------------------------------------------
   2. Le parcours
   --------------------------------------------------------------------------- */

/** Une mesure dans sa colonne : juste assez pour savoir ce qu'on attend d'elle. */
function Vignette({ mesure }: { mesure: Mesure }) {
  const verifies = indicateursVerifies(mesure);
  const total = mesure.indicateurs.length;

  return (
    <a
      href={`#mesure-${mesure.numero}`}
      className="an-lien-carte"
      style={s("display:flex; flex-direction:column; gap:8px; padding:12px 13px; border-radius:var(--r-bloc); background:var(--carte); border:var(--trait-fin) solid var(--bordure); color:var(--texte); text-decoration:none; box-shadow:0 1px 0 rgba(10,10,10,.04);")}
    >
      <span style={s("display:flex; align-items:center; gap:8px; " + ETIQUETTE + " font-size:10.5px; color:var(--tertiaire);")}>
        <span style={s(TITRE_POLICE + " font-weight:800; color:var(--noir);")}>{mesure.numero}</span>
        {mesure.secteur}
      </span>
      <span style={s(TITRE_POLICE + " font-size:15px; font-weight:800; letter-spacing:-.015em; line-height:1.25; color:var(--noir); text-wrap:pretty;")}>
        {mesure.titre}
      </span>
      <span style={s("display:flex; flex-direction:column; gap:5px;")}>
        <Jauge part={total ? verifies / total : 0} />
        <span style={s("font-size:12px; color:var(--texte-3); font-variant-numeric:tabular-nums;")}>
          {verifies} / {total} {pluriel(verifies, "point")} {pluriel(verifies, "vérifié")}
        </span>
      </span>
    </a>
  );
}

export function Parcours() {
  return (
    <section aria-labelledby="parcours">
      <div style={s("display:flex; align-items:baseline; justify-content:space-between; gap:8px 16px; flex-wrap:wrap; margin-bottom:14px;")}>
        <h2 id="parcours" style={s("margin:0; " + TITRE_POLICE + " font-size:clamp(20px,3.4vw,26px); font-weight:800; letter-spacing:-.03em; color:var(--noir);")}>
          Le parcours des mesures
        </h2>
        <span style={s("font-size:13.5px; color:var(--tertiaire);")}>
          De l&apos;annonce à l&apos;effet sur les ménages
        </span>
      </div>

      <ol className="an-parcours" style={s("margin:0; padding:0; list-style:none;")}>
        {ECHELLE.map(({ cle, libelle, critere }, i) => {
          const mesures = MESURES.filter((m) => statutDe(m) === cle);
          const t = TEINTES[cle];
          const vide = mesures.length === 0;
          const retard = cle === "retard";

          return (
            <li
              key={cle}
              className={`an-colonne${vide ? " vide" : ""}`}
              style={sx("display:flex; flex-direction:column; gap:10px; padding:12px; border-radius:var(--r-carte); border:1px solid;", {
                background: vide ? "transparent" : t.clair,
                borderColor: vide ? "var(--bordure)" : t.bordure,
                borderStyle: vide ? "dashed" : "solid",
              })}
            >
              <div style={s("flex:1; display:flex; flex-direction:column; gap:6px;")}>
                <div style={s("display:flex; align-items:center; justify-content:space-between; gap:8px;")}>
                  <h3 style={sx("margin:0; display:inline-flex; align-items:center; gap:8px; " + TITRE_POLICE + " font-size:13px; font-weight:800; letter-spacing:.04em; text-transform:uppercase; line-height:1.2;", { color: vide ? "var(--texte-3)" : t.texte })}>
                    <span style={s("font-size:11px; color:var(--tertiaire);")} aria-hidden="true">
                      {retard ? "!" : i + 1}
                    </span>
                    <Point statut={cle} taille={9} />
                    {libelle}
                  </h3>
                  <span
                    aria-label={`${mesures.length} ${pluriel(mesures.length, "mesure")}`}
                    style={sx("min-width:26px; height:26px; padding:0 8px; border-radius:999px; display:inline-flex; align-items:center; justify-content:center; " + TITRE_POLICE + " font-size:13px; font-weight:800;", {
                      background: vide ? "var(--bordure-claire)" : t.plein,
                      color: vide ? "var(--desactive-texte)" : cle === "annonce" ? "var(--noir)" : "#fff",
                    })}
                  >
                    {mesures.length}
                  </span>
                </div>
                <p className="an-critere" style={s("margin:0; font-size:12.5px; line-height:1.45; color:var(--texte-3); text-wrap:pretty;")}>
                  {critere}
                </p>
              </div>

              {vide ? (
                <p className="an-large" style={s("margin:auto 0 0; padding:14px 0 4px; font-size:12.5px; text-align:center; color:var(--desactive-texte);")}>
                  Aucune mesure pour l&apos;instant
                </p>
              ) : (
                <ul style={s("margin:0; padding:0; list-style:none; display:flex; flex-direction:column; gap:8px;")}>
                  {mesures.map((m) => (
                    <li key={m.numero}>
                      <Vignette mesure={m} />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>

      {/* Sur téléphone, les statuts vides sont repliés à leur titre : leur
          définition se lit ici, à la demande. */}
      <details className="an-mobile" style={s("margin-top:10px; padding:12px 14px; border-radius:var(--r-bloc); background:var(--carte); border:1px solid var(--bordure);")}>
        <summary style={s("cursor:pointer; font-size:14px; font-weight:700; color:var(--vert);")}>
          Que veut dire chaque statut ?
        </summary>
        <dl style={s("margin:12px 0 0; display:flex; flex-direction:column; gap:10px;")}>
          {ECHELLE.map(({ cle, critere }) => (
            <div key={cle} style={s("display:flex; flex-direction:column; gap:5px;")}>
              <dt><Pastille statut={cle} /></dt>
              <dd style={s("margin:0; font-size:13.5px; line-height:1.5; color:var(--texte-2); text-wrap:pretty;")}>{critere}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   3. Une mesure
   --------------------------------------------------------------------------- */

/**
 * La frise des quatre étapes.
 *
 * Les étapes franchies prennent chacune leur couleur, pour que la frise se lise
 * comme le parcours au-dessus. Une mesure en retard garde ce qu'elle a atteint ;
 * le retard s'ajoute en rouge sous la frise.
 */
function Frise({ mesure }: { mesure: Mesure }) {
  const atteinte = etapeAtteinte(mesure);
  const enRetard = statutDe(mesure) === "retard";

  return (
    <div>
      <ol
        aria-label={`Progression : étape ${atteinte + 1} sur ${ETAPES_SUIVI.length}, ${ETAPES_SUIVI[atteinte].libelle}${enRetard ? ", en retard" : ""}`}
        style={s("margin:0; padding:0; list-style:none; display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:5px;")}
      >
        {ETAPES_SUIVI.map(({ cle, libelle }, i) => {
          const franchie = i <= atteinte;
          const courante = i === atteinte;
          return (
            <li key={cle} aria-hidden="true" style={s("display:flex; flex-direction:column; gap:6px; min-width:0;")}>
              <span style={sx("display:block; height:8px; border-radius:999px;", { background: franchie ? TEINTES[cle].plein : "var(--bordure-claire)" })} />
              <span
                style={sx("font-size:11.5px; line-height:1.25; text-wrap:balance;", {
                  fontWeight: courante ? 800 : 500,
                  color: courante ? "var(--noir)" : franchie ? "var(--texte-3)" : "var(--desactive-texte)",
                })}
              >
                {libelle}
              </span>
            </li>
          );
        })}
      </ol>
      {enRetard ? (
        <p style={s("margin:8px 0 0; font-size:12.5px; font-weight:700; color:var(--rouge-fonce);")}>
          ● En retard ou non constaté sur le terrain
        </p>
      ) : null}
    </div>
  );
}

/** Ce qu'il faut guetter : l'événement qui ferait passer la mesure à l'étape suivante. */
function Attendu({ mesure }: { mesure: Mesure }) {
  const suivante = etapeSuivante(mesure);
  if (!suivante || !mesure.prochaineEtape) return null;
  const t = TEINTES[suivante.cle];

  return (
    <div style={sx("padding:13px 15px; border-radius:var(--r-bloc); border:1px solid; border-left-width:4px;", { background: t.clair, borderColor: t.bordure, borderLeftColor: t.plein })}>
      <span style={sx(ETIQUETTE + " display:block; font-size:10.5px;", { color: t.texte })}>
        Pour passer à « {suivante.libelle} »
      </span>
      <span style={s("display:block; margin-top:4px; font-size:14.5px; font-weight:600; line-height:1.45; color:var(--texte); text-wrap:pretty;")}>
        {mesure.prochaineEtape}
      </span>
    </div>
  );
}

const ETATS: Record<EtatIndicateur, { signe: string; libelle: string; couleur: string; fond: string; accent: string }> = {
  "a-verifier": { signe: "?", libelle: "À vérifier", couleur: "var(--tertiaire)", fond: "var(--fond)", accent: "var(--tertiaire)" },
  constate: { signe: "✓", libelle: "Constaté", couleur: "#fff", fond: "var(--vert)", accent: "var(--vert-fonce)" },
  "non-constate": { signe: "✕", libelle: "Non constaté", couleur: "#fff", fond: "var(--rouge)", accent: "var(--rouge-fonce)" },
};

function Indicateurs({ mesure }: { mesure: Mesure }) {
  const verifies = indicateursVerifies(mesure);
  const total = mesure.indicateurs.length;

  return (
    <div>
      <div style={s("display:flex; align-items:baseline; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:8px;")}>
        <h4 style={s("margin:0; " + ETIQUETTE + " color:var(--noir);")}>Ce qu&apos;on vérifie</h4>
        <span style={s("font-size:13px; font-weight:700; color:var(--texte-3); font-variant-numeric:tabular-nums;")}>
          {verifies} / {total} {pluriel(verifies, "vérifié")}
        </span>
      </div>
      <div style={s("margin-bottom:10px;")}>
        <Jauge part={total ? verifies / total : 0} />
      </div>

      <ul style={s("margin:0; padding:0; list-style:none; display:flex; flex-direction:column;")}>
        {mesure.indicateurs.map(({ intitule, etat, constat }) => {
          const e = ETATS[etat];
          return (
            <li key={intitule} style={s("display:flex; align-items:flex-start; gap:11px; padding:9px 0; border-bottom:1px solid var(--bordure-claire);")}>
              <span
                aria-hidden="true"
                style={sx("flex:0 0 auto; width:22px; height:22px; margin-top:1px; border-radius:999px; display:inline-flex; align-items:center; justify-content:center; font-size:12px; font-weight:800; border:1px solid var(--bordure);", { background: e.fond, color: e.couleur })}
              >
                {e.signe}
              </span>
              <span style={s("flex:1; min-width:0; font-size:14px; line-height:1.4; color:var(--texte); text-wrap:pretty;")}>
                {intitule}
                {constat ? <span style={s("display:block; margin-top:2px; font-size:12.5px; color:var(--texte-3);")}>{constat}</span> : null}
              </span>
              <span style={sx("flex:0 0 auto; font-size:12px; font-weight:700; white-space:nowrap;", { color: e.accent })}>
                {e.libelle}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** L'historique en frise verticale, le plus récent en tête. */
function Historique({ mesure }: { mesure: Mesure }) {
  const lignes = [...mesure.historique].reverse();

  return (
    <div className="an-historique">
      <h4 style={s("margin:0 0 12px; " + ETIQUETTE + " color:var(--noir);")}>Historique et sources</h4>
      <ol style={s("margin:0; padding:0; list-style:none;")}>
        {lignes.map(({ date, statut, texte, source }, i) => (
          <li key={`${date}-${statut}`} style={s("position:relative; display:flex; gap:12px; padding-bottom:14px;")}>
            {/* Le fil qui relie les événements ; le dernier n'en a pas. */}
            {i < lignes.length - 1 ? (
              <span aria-hidden="true" style={s("position:absolute; left:5px; top:16px; bottom:0; width:2px; background:var(--bordure);")} />
            ) : null}
            <span style={s("padding-top:4px;")}>
              <Point statut={statut} taille={12} />
            </span>
            <div style={s("flex:1; min-width:0; display:flex; flex-direction:column; gap:4px;")}>
              <span style={s("display:flex; align-items:center; gap:8px; flex-wrap:wrap;")}>
                <time dateTime={date} style={s(TITRE_POLICE + " font-size:13px; font-weight:800; color:var(--noir);")}>
                  {dateCourte(date)}
                </time>
                <span style={sx("font-size:12px; font-weight:700;", { color: TEINTES[statut].texte })}>
                  {echelon(statut).libelle}
                </span>
              </span>
              <span style={s("font-size:14px; line-height:1.5; color:var(--texte-2); text-wrap:pretty;")}>{texte}</span>
              <span style={s("font-size:12.5px; line-height:1.5; color:var(--tertiaire); text-wrap:pretty;")}>
                Source :{" "}
                {source.url ? (
                  <a href={source.url} target="_blank" rel="noopener noreferrer" style={s("font-weight:700; color:var(--vert);")}>
                    {source.nom}
                  </a>
                ) : (
                  <strong style={s("color:var(--texte-3);")}>{source.nom}</strong>
                )}
                {source.titre ? <> — « {source.titre} »</> : null}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function CarteMesure({ mesure, maintenant }: { mesure: Mesure; maintenant: number }) {
  const statut = statutDe(mesure);

  return (
    <article id={`mesure-${mesure.numero}`} className="an-ancre" style={s(CARTE + " overflow:hidden;")}>
      {/* Le liseré de tête prend la couleur du statut : c'est ce qu'on repère
          en faisant défiler les cartes. */}
      <div aria-hidden="true" style={sx("height:6px;", { background: TEINTES[statut].plein })} />

      <div style={s("padding:clamp(16px,3vw,24px); display:flex; flex-direction:column; gap:18px;")}>
        <header style={s("display:flex; flex-direction:column; gap:8px;")}>
          <div style={s("display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;")}>
            <span style={s("display:inline-flex; align-items:center; gap:10px;")}>
              <span style={s(TITRE_POLICE + " font-size:13px; font-weight:800; color:var(--noir); padding:3px 9px; border:var(--trait) solid var(--noir); border-radius:var(--r-pastille);")}>
                {mesure.numero}
              </span>
              <span style={s(ETIQUETTE + " color:var(--texte-3);")}>{mesure.secteur}</span>
            </span>
            <Pastille statut={statut} />
          </div>

          <h3 style={s("margin:0; " + TITRE_POLICE + " font-size:clamp(21px,3.2vw,27px); font-weight:800; letter-spacing:-.03em; line-height:1.15; color:var(--noir); text-wrap:pretty;")}>
            {mesure.titre}
          </h3>

          <p style={s("margin:0; font-size:13px; color:var(--tertiaire);")}>
            Annoncé le {dateCourte(annonceLe(mesure))} · {ilYA(annonceLe(mesure), maintenant)}
          </p>
        </header>

        <Frise mesure={mesure} />

        <div className="an-mesure-corps">
          <div className="an-col" style={s("display:flex; flex-direction:column; gap:18px; min-width:0;")}>
            <p style={s("margin:0; font-size:15px; line-height:1.65; color:var(--texte-2); text-wrap:pretty;")}>
              {mesure.resume}
            </p>
            <Attendu mesure={mesure} />
            <Historique mesure={mesure} />
          </div>

          <div className="an-col" style={s("display:flex; flex-direction:column; gap:16px; min-width:0;")}>
            <Indicateurs mesure={mesure} />

            {/* Le lien vers le signalement, dit dans les mots de la mesure : c'est
                le lecteur, sur son marché ou face à son bailleur, qui voit en
                premier si l'annonce tient. */}
            <div style={s("display:flex; flex-direction:column; gap:10px; padding:14px 16px; border-radius:var(--r-bloc); background:var(--jaune-clair); border:1px solid var(--jaune-bordure);")}>
              <span style={s("font-size:14.5px; font-weight:700; line-height:1.45; color:var(--texte); text-wrap:pretty;")}>
                {mesure.appel}
              </span>
              <a
                href="/signaler"
                style={s("align-self:flex-start; display:inline-flex; align-items:center; min-height:44px; padding:0 16px; border:var(--trait) solid var(--noir); border-radius:var(--r-bouton); background:var(--jaune); color:var(--noir); " + TITRE_POLICE + " font-size:14px; font-weight:800; text-decoration:none; white-space:nowrap;")}
              >
                Signale-le →
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------------------
   Le flanc : sommaire et journal
   --------------------------------------------------------------------------- */

export function Flanc({ maintenant }: { maintenant: number }) {
  const entrees = journal().slice(0, 6);

  return (
    <aside className="an-flanc" style={s("display:flex; flex-direction:column; gap:16px;")}>
      {/* Le sommaire n'apparaît que sur grand écran : sur téléphone, les puces
          collées en haut font le même travail. */}
      <nav aria-label="Les mesures" className="an-flanc-sommaire" style={s(CARTE + " padding:16px 18px;")}>
        <h2 style={s("margin:0 0 10px; " + ETIQUETTE + " color:var(--noir);")}>Les mesures</h2>
        <ol style={s("margin:0; padding:0; list-style:none; display:flex; flex-direction:column;")}>
          {MESURES.map((m) => (
            <li key={m.numero} style={s("border-top:1px solid var(--bordure-claire);")}>
              <a href={`#mesure-${m.numero}`} style={s("display:flex; align-items:center; gap:10px; padding:10px 0; color:var(--texte); text-decoration:none;")}>
                <span style={s(TITRE_POLICE + " font-size:12px; font-weight:800; color:var(--tertiaire);")}>{m.numero}</span>
                <span style={s("flex:1; min-width:0; font-size:14px; font-weight:700; line-height:1.3;")}>{m.titreCourt}</span>
                <span style={sx("font-size:11.5px; font-weight:700; white-space:nowrap;", { color: TEINTES[statutDe(m)].texte })}>
                  {echelon(statutDe(m)).libelle}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <section style={s(CARTE + " padding:16px 18px;")}>
        <h2 style={s("margin:0 0 12px; " + ETIQUETTE + " color:var(--noir);")}>Dernières mises à jour</h2>
        <ol style={s("margin:0; padding:0; list-style:none; display:flex; flex-direction:column; gap:12px;")}>
          {entrees.map(({ date, statut, texte, mesure }) => (
            <li key={`${mesure.numero}-${date}-${statut}`} style={s("display:flex; gap:10px;")}>
              <span style={s("padding-top:5px;")}><Point statut={statut} /></span>
              <span style={s("flex:1; min-width:0; display:flex; flex-direction:column; gap:2px;")}>
                <span style={s("font-size:12px; color:var(--tertiaire);")}>
                  <time dateTime={date}>{dateCourte(date)}</time> · {ilYA(date, maintenant)}
                </span>
                <a href={`#mesure-${mesure.numero}`} style={s("font-size:13.5px; font-weight:700; color:var(--noir); text-decoration:none;")}>
                  {mesure.titreCourt} — {echelon(statut).libelle}
                </a>
                <span style={s("font-size:13px; line-height:1.45; color:var(--texte-3); text-wrap:pretty;")}>{texte}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section style={s("background:var(--noir); color:#fff; border-radius:var(--r-carte); padding:18px;")}>
        <h2 style={s("margin:0 0 6px; " + TITRE_POLICE + " font-size:17px; font-weight:800; letter-spacing:-.015em; color:#fff; text-wrap:pretty;")}>
          Tu vois ce qui se passe sur le terrain
        </h2>
        <p style={s("margin:0 0 14px; font-size:13.5px; line-height:1.55; color:rgba(255,255,255,.72); text-wrap:pretty;")}>
          Un loyer qui monte malgré le gel, un prix qui ne bouge pas au marché :
          ton signalement déclenche une vérification.
        </p>
        <a
          href="/signaler"
          style={s("display:flex; align-items:center; justify-content:center; min-height:46px; padding:0 16px; border-radius:var(--r-bouton); background:var(--jaune); color:var(--noir); " + TITRE_POLICE + " font-size:14.5px; font-weight:800; text-decoration:none;")}
        >
          Signaler un abus →
        </a>
      </section>
    </aside>
  );
}
