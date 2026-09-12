import type { CSSProperties } from "react";
import { s, sx } from "@/lib/poc/style";
import { dateCourte } from "@/lib/programme";
import {
  ECHELLE,
  ETAPES_SUIVI,
  MESURES,
  RETARD,
  annonceLe,
  echelon,
  etapeAtteinte,
  indicateursVerifies,
  joursEntre,
  statutDe,
  type EtatIndicateur,
  type Mesure,
  type Statut,
} from "@/lib/annonces";

/**
 * Le tableau de bord des annonces, mis en forme.
 *
 * Trois niveaux de lecture, dans l'ordre où on les cherche : d'abord « où en
 * est-on » en une ligne par mesure, puis ce que veut dire chaque statut, puis
 * le détail d'une mesure — ce qu'on vérifie, d'où vient l'information, ce qui
 * a changé. Qui ne lit que le premier bloc repart avec la réponse ; qui veut
 * la contester trouve la source deux blocs plus bas.
 *
 * Tout est rendu par le serveur : rien ici n'a besoin du navigateur, et
 * l'historique se replie avec un `<details>` natif plutôt qu'avec un script.
 */

const TITRE_POLICE = "font-family:var(--font-titre),var(--font-corps),sans-serif;";

const CARTE =
  "background:var(--carte); border:var(--trait-fin) solid var(--bordure);" +
  " border-radius:var(--r-carte);";

const ETIQUETTE =
  "font-size:11.5px; font-weight:700; letter-spacing:.1em;" +
  " text-transform:uppercase;";

/* ---------------------------------------------------------------------------
   Les couleurs de l'échelle
   --------------------------------------------------------------------------- */

type Teinte = { plein: string; encre: string; clair: string; bordure: string; texte: string };

/* `encre` est la couleur du texte posé sur l'aplat : le jaune de la charte ne
   porte que du noir, les autres portent du blanc. */
const TEINTES: Record<Statut, Teinte> = {
  annonce: { plein: "var(--jaune)", encre: "var(--noir)", clair: "var(--jaune-clair)", bordure: "var(--jaune-bordure)", texte: "var(--jaune-texte)" },
  decide: { plein: "var(--bleu)", encre: "#fff", clair: "var(--bleu-clair)", bordure: "var(--bleu-bordure)", texte: "var(--bleu-texte)" },
  "mise-en-oeuvre": { plein: "var(--orange)", encre: "#fff", clair: "var(--orange-clair)", bordure: "var(--orange-bordure)", texte: "var(--orange-texte)" },
  effectif: { plein: "var(--vert)", encre: "#fff", clair: "var(--vert-tres-clair)", bordure: "var(--vert-bordure)", texte: "var(--vert-fonce)" },
  retard: { plein: "var(--rouge)", encre: "#fff", clair: "var(--rouge-clair)", bordure: "var(--rouge-bordure)", texte: "var(--rouge-fonce)" },
};

/** Le titre de chaque bloc, sous le même filet noir que le bilan. */
function Rubrique({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      style={s("margin:0 0 16px; padding-bottom:10px; scroll-margin-top:16px; border-bottom:var(--trait) solid var(--noir); " + ETIQUETTE + " color:var(--noir);")}
    >
      {children}
    </h2>
  );
}

/**
 * La pastille de statut.
 *
 * Le point de couleur ne porte jamais seul l'information : le libellé est
 * toujours écrit à côté, pour qui ne distingue pas le jaune de l'orange.
 */
export function Pastille({ statut, style }: { statut: Statut; style?: CSSProperties }) {
  const t = TEINTES[statut];
  return (
    <span
      style={{
        ...sx(
          "display:inline-flex; align-items:center; gap:7px; padding:5px 11px; border-radius:999px; white-space:nowrap; " +
            TITRE_POLICE +
            " font-size:11.5px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; border:1px solid;",
          { background: t.clair, borderColor: t.bordure, color: t.texte },
        ),
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        style={sx("width:8px; height:8px; border-radius:999px; display:block; flex:0 0 auto;", { background: t.plein })}
      />
      {echelon(statut).libelle}
    </span>
  );
}

/* ---------------------------------------------------------------------------
   1. En un coup d'œil
   --------------------------------------------------------------------------- */

export function VueDEnsemble() {
  const total = MESURES.length;
  const points = MESURES.reduce((n, m) => n + m.indicateurs.length, 0);
  const verifies = MESURES.reduce((n, m) => n + indicateursVerifies(m), 0);

  return (
    <section style={s(CARTE + " padding:20px 22px;")}>
      <Rubrique>Où en est-on ?</Rubrique>

      {/* Le compte par statut. Les cinq cases sont toujours affichées, même à
          zéro : un « 0 effectif » écrit se lit, une case absente ne se
          remarque pas. */}
      <ul style={s("margin:0; padding:0; list-style:none; display:grid; grid-template-columns:repeat(auto-fit,minmax(110px,1fr)); gap:10px;")}>
        {ECHELLE.map(({ cle, libelle }) => {
          const n = MESURES.filter((m) => statutDe(m) === cle).length;
          const t = TEINTES[cle];
          return (
            <li
              key={cle}
              style={sx("border-radius:var(--r-bloc); padding:12px 14px; border:1px solid;", {
                background: n ? t.clair : "var(--fond)",
                borderColor: n ? t.bordure : "var(--bordure-claire)",
              })}
            >
              <span style={sx(TITRE_POLICE + " display:block; font-size:28px; font-weight:800; letter-spacing:-.03em; line-height:1; font-variant-numeric:tabular-nums;", { color: n ? t.texte : "var(--gris-clair)" })}>
                {n}
              </span>
              <span style={s("display:flex; align-items:center; gap:6px; margin-top:6px; font-size:12.5px; font-weight:600; line-height:1.3; color:var(--texte-2);")}>
                <span aria-hidden="true" style={sx("width:7px; height:7px; border-radius:999px; flex:0 0 auto;", { background: t.plein })} />
                {libelle}
              </span>
            </li>
          );
        })}
      </ul>

      <p style={s("margin:14px 0 18px; font-size:14px; line-height:1.6; color:var(--texte-3); text-wrap:pretty;")}>
        <strong style={s("color:var(--texte);")}>{total} mesures suivies</strong>
        {" · "}
        {verifies} point{verifies > 1 ? "s" : ""} vérifié{verifies > 1 ? "s" : ""} sur {points}
      </p>

      {/* Une ligne par mesure, comme le tableau de la fiche. Chaque ligne mène
          au détail plus bas. */}
      <ol style={s("margin:0; padding:0; list-style:none; border-top:1px solid var(--bordure-claire);")}>
        {MESURES.map((m) => (
          <li key={m.numero} style={s("border-bottom:1px solid var(--bordure-claire);")}>
            <a
              href={`#mesure-${m.numero}`}
              style={s("display:flex; align-items:center; gap:12px; padding:12px 2px; flex-wrap:wrap; color:var(--texte); text-decoration:none;")}
            >
              <span style={s(TITRE_POLICE + " font-size:14px; font-weight:800; color:var(--tertiaire); font-variant-numeric:tabular-nums;")}>
                {m.numero}
              </span>
              <span style={s("flex:1 1 200px; min-width:0;")}>
                <span style={s("display:block; font-size:15px; font-weight:700; line-height:1.35; text-wrap:pretty;")}>
                  {m.titre}
                </span>
                <span style={s("display:block; font-size:12.5px; color:var(--tertiaire);")}>
                  {m.secteur}
                </span>
              </span>
              <Pastille statut={statutDe(m)} />
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   2. L'échelle
   --------------------------------------------------------------------------- */

export function Echelle() {
  return (
    <section style={s(CARTE + " padding:20px 22px;")}>
      <Rubrique id="echelle">Comment lire les statuts</Rubrique>

      <ol style={s("margin:0; padding:0; list-style:none; display:grid; grid-template-columns:repeat(auto-fit,minmax(165px,1fr)); gap:10px;")}>
        {ETAPES_SUIVI.map(({ cle, critere }, i) => (
          <li key={cle} style={s("display:flex; flex-direction:column; gap:8px; padding:12px 14px; border-radius:var(--r-bloc); border:1px solid var(--bordure-claire);")}>
            <span style={s("display:flex; align-items:center; gap:8px;")}>
              <span style={s(TITRE_POLICE + " font-size:12px; font-weight:800; color:var(--tertiaire);")}>
                {i + 1}
              </span>
              <Pastille statut={cle} />
            </span>
            <span style={s("font-size:13.5px; line-height:1.5; color:var(--texte-2); text-wrap:pretty;")}>
              {critere}
            </span>
          </li>
        ))}
      </ol>

      {/* Le retard est posé sous la frise et non au bout : ce n'est pas une
          cinquième étape, il peut tomber sur n'importe laquelle. */}
      <div style={s("margin-top:10px; display:flex; align-items:flex-start; gap:10px; flex-wrap:wrap; padding:12px 14px; border-radius:var(--r-bloc); background:var(--rouge-clair); border:1px solid var(--rouge-bordure);")}>
        <Pastille statut={RETARD.cle} />
        <span style={s("flex:1 1 220px; font-size:13.5px; line-height:1.5; color:var(--texte-2); text-wrap:pretty;")}>
          {RETARD.critere} Il peut survenir à n&apos;importe quelle étape.
        </span>
      </div>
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
 * comme l'échelle au-dessus. Une mesure en retard garde ce qu'elle a atteint ;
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
              <span
                style={sx("display:block; height:8px; border-radius:999px;", {
                  background: franchie ? TEINTES[cle].plein : "var(--bordure-claire)",
                })}
              />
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

const ETATS: Record<EtatIndicateur, { signe: string; libelle: string; couleur: string; fond: string }> = {
  "a-verifier": { signe: "?", libelle: "À vérifier", couleur: "var(--tertiaire)", fond: "var(--fond)" },
  constate: { signe: "✓", libelle: "Constaté", couleur: "#fff", fond: "var(--vert)" },
  "non-constate": { signe: "✕", libelle: "Non constaté", couleur: "#fff", fond: "var(--rouge)" },
};

function Indicateurs({ mesure }: { mesure: Mesure }) {
  const verifies = indicateursVerifies(mesure);
  const total = mesure.indicateurs.length;

  return (
    <div>
      <div style={s("display:flex; align-items:baseline; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:10px;")}>
        <h4 style={s("margin:0; " + ETIQUETTE + " color:var(--texte-3);")}>Ce qu&apos;on vérifie</h4>
        <span style={s("font-size:13px; font-weight:700; color:var(--texte-3); font-variant-numeric:tabular-nums;")}>
          {verifies} / {total} vérifiés
        </span>
      </div>

      <ul style={s("margin:0; padding:0; list-style:none; display:grid; grid-template-columns:repeat(auto-fill,minmax(250px,1fr)); gap:6px;")}>
        {mesure.indicateurs.map(({ intitule, etat, constat }) => {
          const e = ETATS[etat];
          return (
            <li key={intitule} style={s("display:flex; align-items:flex-start; gap:10px; padding:9px 11px; border-radius:var(--r-pastille); border:1px solid var(--bordure-claire);")}>
              <span
                aria-hidden="true"
                style={sx("flex:0 0 auto; width:22px; height:22px; border-radius:999px; display:inline-flex; align-items:center; justify-content:center; font-size:12px; font-weight:800; border:1px solid var(--bordure);", { background: e.fond, color: e.couleur })}
              >
                {e.signe}
              </span>
              <span style={s("flex:1; min-width:0; font-size:14px; line-height:1.4; color:var(--texte);")}>
                {intitule}
                <span style={sx("display:block; font-size:12px; font-weight:600;", { color: etat === "a-verifier" ? "var(--tertiaire)" : e.fond })}>
                  {e.libelle}
                  {constat ? <span style={s("font-weight:400; color:var(--texte-3);")}> — {constat}</span> : null}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Historique({ mesure, maintenant }: { mesure: Mesure; maintenant: number }) {
  /* Le plus récent en tête : c'est le changement qu'on vient vérifier. */
  const lignes = [...mesure.historique].reverse();

  return (
    <details style={s("border-top:1px solid var(--bordure-claire); padding-top:12px;")}>
      <summary style={s("cursor:pointer; font-size:14px; font-weight:700; color:var(--vert);")}>
        Historique et sources ({mesure.historique.length})
      </summary>

      <ol style={s("margin:12px 0 0; padding:0; list-style:none; display:flex; flex-direction:column; gap:12px;")}>
        {lignes.map(({ date, statut, texte, source }) => (
          <li key={`${date}-${statut}`} style={s("display:flex; gap:12px; align-items:flex-start;")}>
            <time
              dateTime={date}
              style={s("flex:0 0 auto; width:84px; padding-top:3px; " + TITRE_POLICE + " font-size:13px; font-weight:800; color:var(--texte-2);")}
            >
              {dateCourte(date)}
            </time>
            <div style={s("flex:1; min-width:0; display:flex; flex-direction:column; gap:5px;")}>
              <Pastille statut={statut} style={{ alignSelf: "flex-start" }} />
              <span style={s("font-size:14px; line-height:1.5; color:var(--texte-2); text-wrap:pretty;")}>
                {texte}
              </span>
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

      <p style={s("margin:12px 0 0; font-size:12.5px; color:var(--tertiaire);")}>
        Dernier changement il y a {depuis(mesure.historique.at(-1)?.date ?? annonceLe(mesure), maintenant)}.
      </p>
    </details>
  );
}

const depuis = (iso: string, maintenant: number) => {
  const n = joursEntre(iso, maintenant);
  return n === 0 ? "moins d'un jour" : `${n} jour${n > 1 ? "s" : ""}`;
};

export function CarteMesure({ mesure, maintenant }: { mesure: Mesure; maintenant: number }) {
  const statut = statutDe(mesure);
  const jours = joursEntre(annonceLe(mesure), maintenant);

  return (
    <article
      id={`mesure-${mesure.numero}`}
      style={s(CARTE + " scroll-margin-top:16px; overflow:hidden;")}
    >
      {/* Le liseré de tête prend la couleur du statut : c'est ce qu'on repère
          en faisant défiler les trois cartes. */}
      <div aria-hidden="true" style={sx("height:6px;", { background: TEINTES[statut].plein })} />

      <div style={s("padding:20px 22px; display:flex; flex-direction:column; gap:18px;")}>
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

          <h3 style={s("margin:0; " + TITRE_POLICE + " font-size:clamp(20px,3.6vw,24px); font-weight:800; letter-spacing:-.025em; line-height:1.18; color:var(--noir); text-wrap:pretty;")}>
            {mesure.titre}
          </h3>

          <p style={s("margin:0; font-size:13px; color:var(--tertiaire);")}>
            Annoncé le {dateCourte(annonceLe(mesure))}
            {" · "}
            {jours === 0 ? "aujourd'hui" : `il y a ${jours} jour${jours > 1 ? "s" : ""}`}
          </p>
        </header>

        <Frise mesure={mesure} />

        <p style={s("margin:0; font-size:15px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
          {mesure.resume}
        </p>

        <Indicateurs mesure={mesure} />

        <Historique mesure={mesure} maintenant={maintenant} />

        {/* Le lien vers le signalement, dit dans les mots de la mesure : c'est
            le lecteur, sur son marché ou face à son bailleur, qui voit en
            premier si l'annonce tient. */}
        <div style={s("display:flex; align-items:center; justify-content:space-between; gap:10px 16px; flex-wrap:wrap; padding:14px 16px; border-radius:var(--r-bloc); background:var(--jaune-clair); border:1px solid var(--jaune-bordure);")}>
          <span style={s("flex:1 1 220px; font-size:14.5px; font-weight:600; line-height:1.45; color:var(--texte); text-wrap:pretty;")}>
            {mesure.appel}
          </span>
          <a
            href="/signaler"
            style={s("display:inline-flex; align-items:center; min-height:42px; padding:0 16px; border:var(--trait) solid var(--noir); border-radius:var(--r-bouton); background:var(--jaune); color:var(--noir); " + TITRE_POLICE + " font-size:14px; font-weight:800; text-decoration:none; white-space:nowrap;")}
          >
            Signale-le →
          </a>
        </div>
      </div>
    </article>
  );
}
