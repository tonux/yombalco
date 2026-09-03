/**
 * La file vue par secteur.
 *
 * Les onglets de statut disent où en est le travail ; ils ne disent pas de quoi
 * il est fait. Or c'est le secteur qui décide de la suite d'un dossier : il
 * nomme l'autorité à saisir, et l'accumulation de dossiers sur un même secteur
 * est en soi le signal que la campagne cherche. D'où ce bandeau, lu avant la
 * file : combien de dossiers par domaine, ce qui y attend encore quelqu'un, et
 * comment chacun se répartit entre les six statuts.
 *
 * Les chiffres portés ici sont ceux de toute la base et non ceux de la page
 * affichée : ce bandeau est un tableau de bord, pas un résumé de la liste. Ce
 * qu'il change, en revanche, c'est le filtre — une carte ouvre son secteur dans
 * la file, en gardant l'onglet de statut et la recherche en cours.
 */
import {
  nombreATraiter,
  SANS_SECTEUR,
  STATUTS,
  teinteStatut,
  type CompteSecteur,
} from "@/lib/admin/etats";
import { s, sx } from "@/lib/poc/style";
import { CARTE } from "@/components/admin/style";

const SANS_NOM = "Secteur non renseigné";

export function ParSecteur({
  secteurs,
  choisi,
  choisir,
}: {
  secteurs: CompteSecteur[];
  /** `null` : tous les secteurs. `SANS_SECTEUR` : ceux qui n'en portent pas. */
  choisi: string | null;
  choisir: (secteur: string | null) => void;
}) {
  /* Rien à répartir : ni base vide ni agrégat refusé n'ont à laisser une carte
     creuse au-dessus de la file. La liste, elle, dira ce qu'il en est. */
  if (!secteurs.length) return null;

  const total = secteurs.reduce((somme, c) => somme + c.total, 0);
  /* Le secteur le plus lourd donne l'échelle : les barres se comparent entre
     elles, sans quoi une file dominée par un domaine les écraserait toutes. */
  const sommet = Math.max(1, ...secteurs.map((c) => c.total));
  const attente = nombreATraiter(
    secteurs.reduce<Record<string, number>>((tout, c) => {
      for (const [statut, nombre] of Object.entries(c.parStatut)) {
        tout[statut] = (tout[statut] ?? 0) + nombre;
      }
      return tout;
    }, {}),
  );

  /* Seuls les statuts présents quelque part sont légendés : une légende de six
     entrées dont quatre ne se voient nulle part se lit moins bien qu'une de
     deux. */
  const presents = STATUTS.filter((m) =>
    secteurs.some((c) => (c.parStatut[m.valeur] ?? 0) > 0),
  );

  return (
    <section style={s(CARTE + " margin-bottom:16px;")}>
      <div style={s("display:flex; align-items:baseline; justify-content:space-between; gap:14px; flex-wrap:wrap; margin-bottom:14px;")}>
        <h2 style={s("margin:0; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:15.5px; font-weight:800; color:var(--noir);")}>
          Par secteur
        </h2>
        <p style={s("margin:0; font-size:12.5px; color:var(--tertiaire);")}>
          {secteurs.length} secteur{secteurs.length > 1 ? "s" : ""} ·{" "}
          {total.toLocaleString("fr-FR")} dossier{total > 1 ? "s" : ""} ·{" "}
          <strong style={sx("font-weight:700;", {
            color: attente > 0 ? "var(--rouge-fonce)" : "var(--tertiaire)",
          })}>
            {attente.toLocaleString("fr-FR")} à traiter
          </strong>
        </p>
      </div>

      <div style={s("display:grid; gap:10px; grid-template-columns:repeat(auto-fill,minmax(212px,1fr));")}>
        {secteurs.map((compte) => (
          <Carte
            key={compte.secteur ?? SANS_SECTEUR}
            compte={compte}
            part={total ? (compte.total / total) * 100 : 0}
            largeur={(compte.total / sommet) * 100}
            actif={choisi !== null && (compte.secteur ?? SANS_SECTEUR) === choisi}
            /* Recliquer sur le secteur ouvert le referme : c'est le geste
               attendu d'un filtre porté par la carte elle-même, et il évite un
               second bouton « tout » que personne ne cherche. */
            choisir={() =>
              choisir(
                choisi !== null && (compte.secteur ?? SANS_SECTEUR) === choisi
                  ? null
                  : (compte.secteur ?? SANS_SECTEUR),
              )
            }
          />
        ))}
      </div>

      <div style={s("margin-top:14px; display:flex; gap:8px 16px; flex-wrap:wrap; align-items:center;")}>
        {presents.map((m) => (
          <span
            key={m.valeur}
            style={s("display:inline-flex; align-items:center; gap:6px; font-size:12px; color:var(--tertiaire);")}
          >
            <span
              aria-hidden="true"
              style={sx("width:9px; height:9px; border-radius:3px; display:block;", {
                background: teinteStatut(m.valeur),
              })}
            />
            {m.libelle}
          </span>
        ))}
        {choisi !== null && (
          <button
            type="button"
            onClick={() => choisir(null)}
            style={s("margin-left:auto; min-height:30px; padding:0 12px; border-radius:999px; font-size:12.5px; font-weight:700; background:var(--carte); color:var(--noir); cursor:pointer;")}
          >
            Tous les secteurs
          </button>
        )}
      </div>
    </section>
  );
}

/** Un secteur : son volume, ce qu'il attend, et sa composition. */
function Carte({
  compte,
  part,
  largeur,
  actif,
  choisir,
}: {
  compte: CompteSecteur;
  /** Sa part de la file, en pourcentage. */
  part: number;
  /** La largeur de sa barre, rapportée au secteur le plus lourd. */
  largeur: number;
  actif: boolean;
  choisir: () => void;
}) {
  const attente = nombreATraiter(compte.parStatut);
  const segments = STATUTS.map((m) => ({
    ...m,
    nombre: compte.parStatut[m.valeur] ?? 0,
  })).filter((segment) => segment.nombre > 0);

  return (
    <button
      type="button"
      onClick={choisir}
      aria-pressed={actif}
      title={
        actif
          ? "Retirer le filtre de secteur"
          : `N'afficher que ${compte.secteur ?? "les dossiers sans secteur"}`
      }
      style={sx("width:100%; display:block; text-align:left; padding:12px 13px; border-radius:var(--r-bloc); cursor:pointer;", {
        border: actif
          ? "var(--trait) solid var(--vert)"
          : "var(--trait-fin) solid var(--bordure)",
        background: actif ? "var(--vert-tres-clair)" : "var(--champ-fond)",
      })}
    >
      <span style={s("display:flex; align-items:baseline; justify-content:space-between; gap:8px;")}>
        <span
          style={sx("font-size:13px; font-weight:700; line-height:1.3;", {
            /* Le secteur manquant est nommé en gris : c'est une ligne à
               corriger, pas un domaine à instruire. */
            color: compte.secteur ? "var(--texte-2)" : "var(--tertiaire)",
          })}
        >
          {compte.secteur ?? SANS_NOM}
        </span>
        <span style={s("font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:19px; font-weight:800; letter-spacing:-.02em; color:var(--noir);")}>
          {compte.total.toLocaleString("fr-FR")}
        </span>
      </span>

      {/* La barre porte deux informations à la fois : sa longueur dit le poids
          du secteur, ses segments disent où en sont ses dossiers. */}
      <span style={s("display:block; margin:9px 0 8px; height:8px;")}>
        <span
          style={sx("display:flex; height:100%; border-radius:999px; overflow:hidden;", {
            width: `${Math.max(4, largeur)}%`,
          })}
        >
          {segments.map((segment) => (
            <span
              key={segment.valeur}
              title={`${segment.libelle} — ${segment.nombre}`}
              style={sx("height:100%; display:block;", {
                width: `${(segment.nombre / compte.total) * 100}%`,
                background: teinteStatut(segment.valeur),
              })}
            />
          ))}
        </span>
      </span>

      <span style={s("display:flex; align-items:baseline; justify-content:space-between; gap:8px; font-size:12px;")}>
        <span
          style={sx("font-weight:700;", {
            color: attente > 0 ? "var(--rouge-fonce)" : "var(--tertiaire)",
          })}
        >
          {attente > 0 ? `${attente} à traiter` : "rien en attente"}
        </span>
        <span style={s("color:var(--tertiaire);")}>
          {part < 1 && part > 0 ? "< 1" : Math.round(part)} %
        </span>
      </span>
    </button>
  );
}
