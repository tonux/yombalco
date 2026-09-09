import { s, sx } from "@/lib/poc/style";
import { Glyphe } from "@/components/contact/reseaux";
import { RESEAUX } from "@/lib/reseaux";
import { dateCourte } from "@/lib/programme";
import {
  AUDIENCES,
  EFFETS,
  MARCHE,
  NUMERIQUE,
  TOP_SIGNALEMENTS,
} from "@/lib/mobilisation";

/**
 * Le bilan de la mobilisation, mis en forme.
 *
 * L'infographie partagée sur les réseaux pose quatre blocs : la mobilisation
 * numérique, ce qui est le plus signalé, ce que la campagne a fait bouger, et
 * la marche. La page reprend cet ordre — il va du plus large au plus concret,
 * des vues comptées à deux cents personnes dans la rue — mais l'écrit en texte
 * plutôt qu'en image : une image partagée un soir est introuvable le
 * lendemain, illisible au lecteur d'écran, et impossible à corriger.
 */

const CARTE =
  "background:var(--carte); border:var(--trait-fin) solid var(--bordure);" +
  " border-radius:var(--r-carte);";

const TITRE_POLICE = "font-family:var(--font-titre),var(--font-corps),sans-serif;";

const ETIQUETTE =
  "font-size:11.5px; font-weight:700; letter-spacing:.1em;" +
  " text-transform:uppercase;";

const CHIFFRE =
  TITRE_POLICE + " font-weight:800; letter-spacing:-.03em; line-height:1.05;";

/** Le titre de chaque bloc, sous le même filet noir que le reste du site. */
function Rubrique({ children }: { children: React.ReactNode }) {
  return (
    <h3 style={s("margin:0 0 16px; padding-bottom:10px; border-bottom:var(--trait) solid var(--noir); " + ETIQUETTE + " color:var(--noir);")}>
      {children}
    </h3>
  );
}

/* ---------------------------------------------------------------------------
   La mobilisation numérique
   --------------------------------------------------------------------------- */

function Numerique() {
  return (
    <section style={s(CARTE + " padding:20px 22px;")}>
      <Rubrique>Une forte mobilisation numérique</Rubrique>

      {/* Une rangée souple et non une grille : ils sont cinq, et une grille à
          colonnes égales laisserait le cinquième seul au bord gauche de sa
          ligne. Ici la dernière ligne s'étire pour occuper toute la largeur. */}
      <ul style={s("margin:0; padding:0; list-style:none; display:flex; flex-wrap:wrap; gap:14px;")}>
        {NUMERIQUE.map(({ valeur, intitule, precision }) => (
          <li
            key={intitule}
            style={s("flex:1 1 235px; border-radius:var(--r-bloc); border:1px solid var(--bordure-claire); background:var(--vert-tres-clair); padding:14px 16px;")}
          >
            {/* Le chiffre porte le bloc ; l'intitulé le qualifie en dessous,
                comme sur l'affiche où le nombre se lit à trois mètres. */}
            <span style={s(CHIFFRE + " display:block; font-size:clamp(24px,4.4vw,30px); color:var(--vert-fonce); font-variant-numeric:tabular-nums;")}>
              {valeur}
            </span>
            <span style={s("display:block; margin-top:5px; font-size:13.5px; line-height:1.45; color:var(--texte-2); text-wrap:pretty;")}>
              {intitule}
              {precision ? (
                <span style={s("display:block; color:var(--tertiaire);")}>
                  {precision}
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   Le podium des signalements
   --------------------------------------------------------------------------- */

/* Les trois places reprennent les couleurs du drapeau plutôt que l'or, l'argent
   et le bronze de l'affiche : un podium métallique sur fond blanc se lit mal,
   et la charte n'a que trois couleurs à donner. */
const RANG = ["var(--vert)", "var(--jaune-fonce)", "var(--rouge)"];

function Podium() {
  return (
    <section style={s(CARTE + " padding:20px 22px;")}>
      <Rubrique>Top 3 des signalements</Rubrique>

      <ol style={s("margin:0; padding:0; list-style:none; display:flex; flex-direction:column; gap:15px;")}>
        {TOP_SIGNALEMENTS.map(({ intitule, part }, i) => (
          <li key={intitule}>
            <div style={s("display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin-bottom:7px;")}>
              <span style={s("font-size:15px; font-weight:700; color:var(--texte); text-wrap:pretty;")}>
                <span
                  aria-hidden="true"
                  style={sx(TITRE_POLICE + " margin-right:9px; font-weight:800; font-variant-numeric:tabular-nums;", {
                    color: RANG[i] ?? "var(--tertiaire)",
                  })}
                >
                  {i + 1}
                </span>
                {intitule}
              </span>
              <span style={sx(CHIFFRE + " font-size:17px; font-variant-numeric:tabular-nums;", { color: "var(--noir)" })}>
                {part} %
              </span>
            </div>

            {/* La barre ne dit rien de plus que le pourcentage écrit à côté :
                elle rend seulement l'écart entre les trois visible d'un coup
                d'œil, donc elle reste décorative. */}
            <div
              aria-hidden="true"
              style={s("height:10px; border-radius:999px; background:var(--bordure-claire); border:1px solid var(--bordure); overflow:hidden;")}
            >
              <div
                style={sx("height:100%; border-radius:999px;", {
                  width: `${Math.min(100, Math.max(0, part))}%`,
                  background: RANG[i] ?? "var(--tertiaire)",
                })}
              />
            </div>
          </li>
        ))}
      </ol>

      <p style={s("margin:14px 0 0; font-size:12.5px; line-height:1.55; color:var(--tertiaire); text-wrap:pretty;")}>
        Part de chaque secteur dans les signalements reçus. Le reste se
        répartit entre les autres secteurs — transport, santé, éducation,
        télécoms et services.
      </p>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   Les réseaux, compte par compte
   --------------------------------------------------------------------------- */

function Audiences() {
  return (
    <section style={s(CARTE + " padding:20px 22px;")}>
      <Rubrique>Réseau par réseau</Rubrique>

      <ul style={s("margin:0; padding:0; list-style:none; display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:12px;")}>
        {AUDIENCES.map(({ cle, mesures }) => {
          /* Le nom et l'adresse ne sont pas recopiés ici : ils viennent de la
             liste des comptes, celle-là même qui remplit les boutons « Nous
             suivre ». Un compte renommé se corrige à un seul endroit. */
          const compte = RESEAUX.find((r) => r.cle === cle);
          if (!compte) return null;

          return (
            <li
              key={cle}
              style={s("border-radius:var(--r-bloc); border:1px solid var(--bordure-claire); padding:14px 16px; display:flex; flex-direction:column; gap:8px;")}
            >
              <a
                href={compte.url}
                target="_blank"
                rel="noopener noreferrer"
                style={s("display:inline-flex; align-items:center; gap:8px; " + TITRE_POLICE + " font-size:14.5px; font-weight:800; letter-spacing:-.01em; color:var(--noir); text-decoration:none;")}
              >
                <Glyphe cle={cle} taille={16} />
                {compte.nom}
              </a>

              <ul style={s("margin:0; padding:0; list-style:none; display:flex; flex-direction:column; gap:4px;")}>
                {mesures.map((mesure) => (
                  <li
                    key={mesure}
                    style={s("font-size:14px; font-weight:600; color:var(--vert-fonce); font-variant-numeric:tabular-nums;")}
                  >
                    {mesure}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   Ce que la campagne a accompagné
   --------------------------------------------------------------------------- */

function Effets() {
  return (
    <section style={s(CARTE + " padding:20px 22px; height:100%;")}>
      <Rubrique>Les effets de la campagne</Rubrique>

      <p style={s("margin:0 0 16px; font-size:14.5px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
        Plusieurs annonces sont intervenues dans le contexte de la mobilisation
        citoyenne :
      </p>

      <ol style={s("margin:0; padding:0; list-style:none; display:flex; flex-direction:column; gap:14px;")}>
        {EFFETS.map(({ date, texte }) => (
          <li
            key={date}
            style={s("display:flex; align-items:flex-start; gap:14px;")}
          >
            {/* La date est le repère de la ligne : elle est posée en bloc à
                gauche, à largeur fixe, pour que les trois textes s'alignent. */}
            <time
              dateTime={date}
              style={s("flex:0 0 auto; width:88px; border-radius:var(--r-bloc); background:var(--jaune-clair); border:1px solid var(--jaune-bordure); padding:8px 6px; text-align:center; " + TITRE_POLICE + " font-size:13.5px; font-weight:800; line-height:1.25; color:var(--jaune-texte);")}
            >
              {dateCourte(date)}
            </time>
            <span style={s("flex:1; font-size:14.5px; line-height:1.55; color:var(--texte-2); text-wrap:pretty;")}>
              {texte}
            </span>
          </li>
        ))}
      </ol>

      <p style={s("margin:16px 0 0; font-size:12.5px; line-height:1.55; color:var(--tertiaire); text-wrap:pretty;")}>
        Ces décisions sont celles des autorités : la campagne les date et les
        relaie, elle ne s&apos;en attribue pas le mérite.
      </p>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   La marche citoyenne
   --------------------------------------------------------------------------- */

function Marche() {
  return (
    <section style={s(CARTE + " padding:20px 22px; height:100%;")}>
      <Rubrique>Marche citoyenne — « {MARCHE.nom} »</Rubrique>

      <dl style={s("margin:0; display:flex; flex-direction:column; gap:14px;")}>
        <div>
          <dt style={sx(ETIQUETTE, { color: "var(--texte-3)" })}>Itinéraire</dt>
          <dd style={s("margin:4px 0 0; font-size:15px; font-weight:600; color:var(--texte); text-wrap:pretty;")}>
            {MARCHE.itineraire}
          </dd>
        </div>

        <div>
          <dt style={sx(ETIQUETTE, { color: "var(--texte-3)" })}>
            Participants mobilisés
          </dt>
          <dd style={s("margin:4px 0 0;")}>
            <span style={s(CHIFFRE + " font-size:clamp(22px,4vw,27px); color:var(--vert-fonce);")}>
              {MARCHE.participants}
            </span>
            <span style={s("display:block; margin-top:4px; font-size:14px; line-height:1.55; color:var(--texte-3); text-wrap:pretty;")}>
              {MARCHE.composition}
            </span>
          </dd>
        </div>

        <div>
          <dt style={sx(ETIQUETTE, { color: "var(--texte-3)" })}>
            Les revendications
          </dt>
          <dd style={s("margin:6px 0 0;")}>
            <ul style={s("margin:0; padding:0; list-style:none; display:flex; flex-wrap:wrap; gap:7px;")}>
              {MARCHE.revendications.map((revendication) => (
                <li
                  key={revendication}
                  style={s("padding:5px 11px; border-radius:var(--r-pastille); background:var(--vert-tres-clair); border:1px solid var(--vert-bordure); font-size:13px; font-weight:600; color:var(--vert-fonce);")}
                >
                  {revendication}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>

      <div style={s("margin-top:16px; padding-top:14px; border-top:1px solid var(--bordure-claire); display:flex; align-items:baseline; gap:10px; flex-wrap:wrap;")}>
        <span style={s(CHIFFRE + " font-size:20px; color:var(--noir);")}>
          {MARCHE.medias} médias
        </span>
        <span style={s("font-size:13.5px; color:var(--texte-3);")}>
          présents pour couvrir la mobilisation.
        </span>
      </div>

      {/* Le mot d'ordre ferme le bloc comme il fermait l'affiche : c'est la
          phrase des pancartes, et c'est elle qu'on répète. */}
      <p style={s("margin:14px 0 0; " + TITRE_POLICE + " font-size:14.5px; font-weight:800; letter-spacing:-.01em; color:var(--vert); text-wrap:pretty;")}>
        « {MARCHE.motDOrdre} »
      </p>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   L'ensemble
   --------------------------------------------------------------------------- */

export function Mobilisation() {
  return (
    <div style={s("display:flex; flex-direction:column; gap:16px;")}>
      <Numerique />
      <Podium />
      <Audiences />

      {/* Les effets et la marche se répondent — ce que la campagne a obtenu
          en haut lieu, ce qu'elle a rassemblé dans la rue — d'où les deux
          colonnes dès que la largeur le permet. */}
      <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:16px;")}>
        <Effets />
        <Marche />
      </div>
    </div>
  );
}
