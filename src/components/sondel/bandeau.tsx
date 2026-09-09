"use client";

import { CompteARebours } from "@/components/bientot/compte-a-rebours";
import { useEtatVeille } from "@/components/sondel/etat";
import { s, sx } from "@/lib/poc/style";
import {
  CHEMIN_VEILLE,
  DATE_VEILLE_COURTE,
  DEBUT_VEILLE,
  VEILLE,
  type EtatVeille,
} from "@/lib/sondel";

/**
 * Le rappel de la veille, en haut de l'accueil.
 *
 * Il se pose entre le ruban et la marque : c'est le premier contenu de la
 * page, parce que c'est le seul qui expire dans quatre jours. Tout le reste de
 * l'accueil — l'appel, le formulaire, les actes — sera encore valable la
 * semaine prochaine.
 *
 * Il est noir quand la page est blanche, ce qui est à la fois le seul moyen de
 * le distinguer du ruban qui le surmonte et exactement ce que dit l'affiche :
 * la veille se tient dans le noir. Le vert reste l'accent, comme partout.
 *
 * Après 20h05, il ne rend rien du tout. Un bandeau qui appelle encore à
 * éteindre ses lumières le lundi matin ferait douter de tout le reste de la
 * page, y compris des chiffres du bilan.
 */

const TITRE_POLICE = "font-family:var(--font-titre),var(--font-corps),sans-serif;";

/* Le noir de la charte est celui des contours ; ici il fait fond, et il est
   poussé d'un cran pour que le contour du bouton s'en détache encore. */
const NUIT = "#050505";

const ETIQUETTE =
  TITRE_POLICE +
  " font-size:11px; font-weight:800; letter-spacing:.14em;" +
  " text-transform:uppercase;";

/** Le bouton qui mène à la page de la veille, dans les deux états visibles. */
function Bouton({ enCours }: { enCours: boolean }) {
  return (
    <a
      href={CHEMIN_VEILLE}
      style={sx(
        "display:inline-flex; align-items:center; gap:8px; min-height:40px;" +
          " padding:0 16px; border-radius:var(--r-bouton); " +
          TITRE_POLICE +
          " font-size:13.5px; font-weight:800; text-decoration:none; white-space:nowrap;",
        enCours
          ? { background: "var(--rouge)", color: "#fff" }
          : { background: "var(--jaune)", color: "var(--noir)" },
      )}
    >
      {enCours ? "Je participe" : "Comment participer"} →
    </a>
  );
}

export function BandeauVeille({ etatInitial }: { etatInitial: EtatVeille }) {
  const etat = useEtatVeille(etatInitial);

  // La veille est passée : le bandeau s'efface de lui-même.
  if (etat === "apres") return null;

  const enCours = etat === "pendant";

  return (
    <aside
      style={sx(
        "width:100%; padding:12px 20px; display:flex; align-items:center;" +
          " justify-content:center; gap:18px 24px; flex-wrap:wrap; text-align:center;",
        { background: NUIT },
      )}
    >
      <div style={s("display:flex; align-items:center; gap:12px; flex-wrap:wrap; justify-content:center;")}>
        {/* Le point rouge ne clignote que pendant la veille : c'est le code du
            direct, et il ne veut plus rien dire si on l'allume à l'avance. */}
        <span
          style={sx(
            ETIQUETTE + " display:inline-flex; align-items:center; gap:8px;",
            { color: enCours ? "var(--rouge)" : "var(--jaune)" },
          )}
        >
          {enCours ? (
            <span
              aria-hidden="true"
              style={s("width:8px; height:8px; border-radius:999px; background:var(--rouge); display:block; animation:jp-battement 1.4s ease-in-out infinite;")}
            />
          ) : null}
          {enCours ? "En ce moment" : DATE_VEILLE_COURTE}
        </span>

        <span style={s(TITRE_POLICE + " font-size:15px; font-weight:800; letter-spacing:-.015em; color:#fff; text-wrap:pretty;")}>
          {enCours ? "Éteignez, allumez une bougie, filmez." : VEILLE.nom}
          <span style={s("font-weight:600; color:rgba(255,255,255,.62);")}>
            {enCours ? "" : ` · ${VEILLE.creneau}`}
          </span>
        </span>
      </div>

      {/* Le décompte disparaît quand il n'a plus rien à décompter : pendant la
          veille, ce sont les cinq minutes en cours qui comptent, et un
          « 00 : 00 : 00 : 03 » ne dirait rien à personne. */}
      {enCours ? null : (
        <CompteARebours
          date={DEBUT_VEILLE}
          taille="compacte"
          encre="var(--jaune)"
          encreLibelle="rgba(255,255,255,.5)"
        />
      )}

      <Bouton enCours={enCours} />
    </aside>
  );
}
