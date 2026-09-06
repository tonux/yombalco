import { s, sx } from "@/lib/poc/style";
import {
  DEPENSES,
  RECETTES,
  RESTE,
  TOTAL_DEPENSES,
  TOTAL_RECETTES,
  francs,
  type Ligne,
} from "@/lib/bilan";

/**
 * Les comptes de la campagne, mis en forme.
 *
 * L'affiche partagée sur les réseaux pose les dépenses à gauche et les
 * recettes à droite ; la page reprend ce découpage, mais commence par les
 * trois chiffres qui répondent à la question qu'on se pose vraiment — combien
 * est entré, combien est sorti, combien reste. Le détail vient ensuite, pour
 * qui veut vérifier.
 */

const CARTE =
  "background:var(--carte); border:var(--trait-fin) solid var(--bordure);" +
  " border-radius:var(--r-carte);";

const ETIQUETTE =
  "font-size:11.5px; font-weight:700; letter-spacing:.1em;" +
  " text-transform:uppercase;";

const CHIFFRE =
  "font-family:var(--font-titre),var(--font-corps),sans-serif;" +
  " font-weight:800; letter-spacing:-.03em; line-height:1.05;";

/* ---------------------------------------------------------------------------
   Les trois chiffres de tête
   --------------------------------------------------------------------------- */

function Cle({
  etiquette,
  montant,
  encre,
  fond,
  bord,
  note,
}: {
  etiquette: string;
  montant: number;
  encre: string;
  fond: string;
  bord: string;
  note: string;
}) {
  return (
    <div
      style={sx(
        "border-radius:var(--r-carte); padding:18px 20px; display:flex; flex-direction:column; gap:6px;",
        { background: fond, border: `var(--trait-fin) solid ${bord}` },
      )}
    >
      <span style={sx(ETIQUETTE, { color: encre })}>{etiquette}</span>
      <span
        style={sx(CHIFFRE + " font-size:clamp(23px,4.6vw,29px);", {
          color: encre,
        })}
      >
        {francs(montant)}
      </span>
      <span style={s("font-size:12.5px; line-height:1.5; color:var(--tertiaire);")}>
        {note}
      </span>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   Le détail, colonne par colonne
   --------------------------------------------------------------------------- */

function Colonne({
  titre,
  fleche,
  fondTitre,
  encreTitre,
  encre,
  lignes,
  total,
  intituleTotal,
}: {
  titre: string;
  /** ↓ pour ce qui sort, ↗ pour ce qui entre : le sens se lit avant le mot. */
  fleche: string;
  fondTitre: string;
  /** La charte est formelle : le jaune ne porte que du noir. */
  encreTitre: string;
  /** L'encre des montants, choisie pour tenir le contraste sur fond blanc. */
  encre: string;
  lignes: Ligne[];
  total: number;
  intituleTotal: string;
}) {
  return (
    /* `height:100%` et le total poussé en bas : les deux colonnes n'ont pas le
       même nombre de lignes, et sans cela le total des recettes flotterait au
       milieu du blanc pendant que celui des dépenses serait en pied de carte. */
    <section style={s(CARTE + " padding:0; overflow:hidden; height:100%; display:flex; flex-direction:column;")}>
      <h2
        style={sx(
          "margin:0; padding:14px 20px; display:flex; align-items:center; gap:11px;" +
            " font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:15px;" +
            " font-weight:800; letter-spacing:.04em; text-transform:uppercase;",
          { background: fondTitre, color: encreTitre },
        )}
      >
        <span
          aria-hidden="true"
          style={sx(
            "width:24px; height:24px; border-radius:999px; display:inline-flex;" +
              " align-items:center; justify-content:center; font-size:13px; flex:0 0 auto;",
            { background: "rgba(0,0,0,.12)" },
          )}
        >
          {fleche}
        </span>
        {titre}
      </h2>

      <ul style={s("margin:0; padding:6px 20px; list-style:none;")}>
        {lignes.map((ligne) => (
          <li
            key={ligne.intitule}
            style={s("padding:13px 0; border-bottom:1px solid var(--bordure-claire); display:flex; align-items:baseline; justify-content:space-between; gap:14px; flex-wrap:wrap;")}
          >
            <span style={s("font-size:15px; font-weight:600; color:var(--texte);")}>
              {ligne.intitule}
              {ligne.precision ? (
                <span style={s("display:block; margin-top:3px; font-size:12.5px; font-weight:400; line-height:1.5; color:var(--tertiaire); text-wrap:pretty;")}>
                  {ligne.precision}
                </span>
              ) : null}
            </span>

            {ligne.montant === null ? (
              /* Une contribution en nature n'a pas de montant, et lui en
                 inventer un — même « 0 F » — laisserait croire qu'elle n'a rien
                 apporté. On dit ce que c'est. */
              <span style={s("padding:3px 10px; border-radius:var(--r-pastille); background:var(--jaune-clair); border:1px solid var(--jaune-bordure); font-size:12px; font-weight:700; color:var(--jaune-texte); white-space:nowrap;")}>
                En nature
              </span>
            ) : (
              <span style={sx(
                "font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:16px; font-weight:800; letter-spacing:-.02em; white-space:nowrap; font-variant-numeric:tabular-nums;",
                { color: encre },
              )}>
                {francs(ligne.montant)}
              </span>
            )}
          </li>
        ))}
      </ul>

      <div style={s("margin-top:auto; padding:16px 20px 20px; display:flex; align-items:baseline; justify-content:space-between; gap:14px; flex-wrap:wrap;")}>
        <span style={sx(ETIQUETTE, { color: "var(--texte-3)" })}>
          {intituleTotal}
        </span>
        <span style={sx(CHIFFRE + " font-size:clamp(21px,4.2vw,26px); font-variant-numeric:tabular-nums;", { color: encre })}>
          {francs(total)}
        </span>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   La jauge d'engagement
   --------------------------------------------------------------------------- */

/**
 * Quelle part de ce qui a été collecté a déjà été dépensée.
 *
 * Un pourcentage dit en une ligne ce que deux totaux demandent de calculer de
 * tête. La barre est bornée à 100 % pour ne pas déborder de son cadre si les
 * dépenses venaient un jour à dépasser les recettes — le chiffre, lui, reste
 * exact et le dirait.
 */
function Jauge() {
  const part = TOTAL_RECETTES ? (TOTAL_DEPENSES / TOTAL_RECETTES) * 100 : 0;
  const largeur = Math.min(100, Math.max(0, part));

  return (
    <div style={s(CARTE + " padding:18px 20px;")}>
      <div style={s("display:flex; align-items:baseline; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:11px;")}>
        <span style={sx(ETIQUETTE, { color: "var(--texte-3)" })}>
          Part des recettes déjà engagée
        </span>
        <span style={sx(CHIFFRE + " font-size:17px;", { color: "var(--noir)" })}>
          {Math.round(part)} %
        </span>
      </div>

      <div
        role="img"
        aria-label={`${Math.round(part)} % des recettes ont été dépensées`}
        style={s("height:14px; border-radius:999px; background:var(--bordure-claire); border:1px solid var(--bordure); overflow:hidden;")}
      >
        <div style={sx("height:100%; border-radius:999px; background:var(--vert);", { width: `${largeur}%` })} />
      </div>

      <p style={s("margin:11px 0 0; font-size:12.5px; line-height:1.55; color:var(--tertiaire); text-wrap:pretty;")}>
        {francs(TOTAL_DEPENSES)} engagés sur {francs(TOTAL_RECETTES)} collectés.
        Le reste est disponible pour la suite de la campagne.
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   L'ensemble
   --------------------------------------------------------------------------- */

export function Comptes() {
  return (
    <div style={s("display:flex; flex-direction:column; gap:16px;")}>
      <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:12px;")}>
        <Cle
          etiquette="Recettes"
          montant={TOTAL_RECETTES}
          encre="var(--jaune-texte)"
          fond="var(--jaune-clair)"
          bord="var(--jaune-bordure)"
          note="Ce qui est entré : cotisations et dons."
        />
        <Cle
          etiquette="Dépenses"
          montant={TOTAL_DEPENSES}
          encre="var(--vert-fonce)"
          fond="var(--vert-tres-clair)"
          bord="var(--vert-bordure)"
          note="Ce qui est sorti, poste par poste."
        />
        <Cle
          etiquette="Reste disponible"
          montant={RESTE}
          encre="var(--noir)"
          fond="var(--carte)"
          bord="var(--noir)"
          note="Ce qui est en caisse à cette date."
        />
      </div>

      <Jauge />

      <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(290px,1fr)); gap:16px;")}>
        <Colonne
          titre="Dépenses"
          fleche="↓"
          fondTitre="var(--vert)"
          encreTitre="#fff"
          encre="var(--vert-fonce)"
          lignes={DEPENSES}
          total={TOTAL_DEPENSES}
          intituleTotal="Total dépenses"
        />
        <Colonne
          titre="Recettes"
          fleche="↗"
          fondTitre="var(--jaune)"
          encreTitre="var(--noir)"
          encre="var(--jaune-texte)"
          lignes={RECETTES}
          total={TOTAL_RECETTES}
          intituleTotal="Total recettes"
        />
      </div>
    </div>
  );
}
