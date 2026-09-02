import Link from "next/link";
import { STATUTS, statutDe } from "@/lib/admin/etats";
import type { Tableau } from "@/lib/admin/abonnes";
import { s, sx } from "@/lib/poc/style";
import { CARTE, TITRE_SECTION } from "@/components/admin/style";
import { PAGES } from "@/lib/admin/chemin";

/**
 * Les chiffres, et rien d'autre.
 *
 * Un tableau de bord ne se travaille pas, il se lit : aucune interaction ici,
 * donc aucun code envoyé au navigateur. Ce qui se manipule vit sur les deux
 * autres pages, où chaque nombre de cet écran renvoie.
 */

/* Deux tailles seulement. Les grands nombres portent la page ; les petits
   qualifient ce qu'ils viennent de dire, et ne doivent pas leur disputer le
   regard. Une troisième taille ferait une hiérarchie que la donnée n'a pas. */
const GRAND =
  "margin:0; font-family:var(--font-titre),var(--font-corps),sans-serif;" +
  " font-size:44px; font-weight:800; letter-spacing:-.04em; line-height:1;";

const PETIT =
  "margin:0; font-family:var(--font-titre),var(--font-corps),sans-serif;" +
  " font-size:26px; font-weight:800; letter-spacing:-.03em; line-height:1;";

const LIBELLE = "margin:7px 0 0; font-size:13px; line-height:1.4; color:var(--tertiaire);";

const GRILLE = "display:grid; gap:14px; grid-template-columns:repeat(auto-fit,minmax(158px,1fr));";

function Nombre({
  valeur,
  libelle,
  ton = "var(--noir)",
  grand = false,
}: {
  valeur: number;
  libelle: string;
  ton?: string;
  grand?: boolean;
}) {
  return (
    <div style={s(CARTE + " padding:20px;")}>
      <p style={sx(grand ? GRAND : PETIT, { color: ton })}>
        {valeur.toLocaleString("fr-FR")}
      </p>
      <p style={s(LIBELLE)}>{libelle}</p>
    </div>
  );
}

/** L'en-tête d'une section, avec le lien vers la page qui la travaille. */
function Rubrique({
  titre,
  vers,
  action,
}: {
  titre: string;
  vers: string;
  action: string;
}) {
  return (
    <div style={s("display:flex; align-items:baseline; justify-content:space-between; gap:16px; flex-wrap:wrap; margin:0 0 12px;")}>
      <h2 style={s(TITRE_SECTION + " margin:0;")}>{titre}</h2>
      <Link href={vers} style={s("font-size:13.5px; font-weight:700; color:var(--vert);")}>
        {action} →
      </Link>
    </div>
  );
}

function Panne({ quoi }: { quoi: string }) {
  return (
    <p style={s(CARTE + " margin:0; padding:16px 18px; font-size:13.5px; line-height:1.55; color:var(--rouge-fonce); background:var(--rouge-clair); border-color:var(--rouge-bordure);")}>
      {quoi}
    </p>
  );
}

/**
 * La répartition des dossiers, en une barre.
 *
 * Six nombres alignés se comparent mal ; une barre dit d'un coup si la file est
 * surtout faite de dossiers neufs ou surtout de dossiers partis. Les segments
 * nuls sont écartés — un trait de zéro pixel donne un liseré parasite.
 */
function Repartition({ compteurs }: { compteurs: Record<string, number> }) {
  const parts = STATUTS.map((m) => ({
    ...m,
    nombre: compteurs[m.valeur] ?? 0,
  })).filter((p) => p.nombre > 0);

  const total = parts.reduce((a, p) => a + p.nombre, 0);
  if (!total) return null;

  return (
    <div style={s(CARTE + " grid-column:1/-1; padding:20px;")}>
      <p style={s("margin:0 0 12px; font-size:13px; font-weight:600; color:var(--texte-3);")}>
        Répartition de la file
      </p>

      <div style={s("display:flex; height:12px; border-radius:999px; overflow:hidden; background:var(--bordure-claire);")}>
        {parts.map((p) => (
          <div
            key={p.valeur}
            title={`${p.libelle} — ${p.nombre}`}
            style={sx("height:100%;", {
              width: `${(p.nombre / total) * 100}%`,
              background: p.fond === "var(--bordure-claire)" ? "var(--gris-clair)" : p.fond,
            })}
          />
        ))}
      </div>

      <div style={s("margin-top:14px; display:flex; gap:8px 18px; flex-wrap:wrap;")}>
        {parts.map((p) => (
          <span
            key={p.valeur}
            style={s("display:inline-flex; align-items:center; gap:7px; font-size:12.5px; color:var(--texte-3);")}
          >
            <span
              aria-hidden="true"
              style={sx("width:9px; height:9px; border-radius:3px; display:block;", {
                background: p.fond === "var(--bordure-claire)" ? "var(--gris-clair)" : p.fond,
              })}
            />
            {p.libelle}
            <strong style={s("color:var(--texte-2);")}>{p.nombre}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}

/** La courbe des inscriptions, sur les sept derniers jours. */
function Semaine({ parJour }: { parJour: Tableau["parJour"] }) {
  /* La plus haute barre donne l'échelle. Un plancher à 1 évite la division par
     zéro d'une semaine sans aucune inscription. */
  const sommet = Math.max(1, ...parJour.map((j) => j.nombre));

  return (
    <div style={s(CARTE + " grid-column:1/-1; padding:20px;")}>
      <p style={s("margin:0 0 14px; font-size:13px; font-weight:600; color:var(--texte-3);")}>
        Inscriptions des sept derniers jours
      </p>
      <div style={s("display:flex; align-items:flex-end; gap:10px; height:88px;")}>
        {parJour.map((j) => (
          <div key={j.jour} style={s("flex:1; display:flex; flex-direction:column; align-items:center; gap:6px;")}>
            <span style={s("font-size:12px; font-weight:700; color:var(--texte-2);")}>
              {j.nombre}
            </span>
            <div
              title={`${j.jour} — ${j.nombre}`}
              style={sx("width:100%; border-radius:4px 4px 0 0; background:var(--vert); min-height:3px;", {
                height: `${Math.round((j.nombre / sommet) * 52)}px`,
              })}
            />
            <span style={s("font-size:11px; color:var(--tertiaire);")}>
              {j.jour.slice(8)}/{j.jour.slice(5, 7)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TableauDeBord({
  liste,
  dossiers,
}: {
  /** `null` : la liste de diffusion n'a pas pu être lue. */
  liste: Tableau | null;
  /** `null` : l'agrégat des signalements n'a pas pu être lu. */
  dossiers: Record<string, number> | null;
}) {
  const total = dossiers
    ? Object.values(dossiers).reduce((a, b) => a + b, 0)
    : 0;

  /* « À traiter » réunit les deux statuts qui attendent quelqu'un : un dossier
     neuf et un dossier en cours de vérification sont l'un et l'autre du travail
     ouvert. C'est le même compte que la pastille du menu. */
  const aTraiter = dossiers
    ? (dossiers[statutDe(null)] ?? 0) + (dossiers.en_verification ?? 0)
    : 0;

  return (
    <div style={s("display:flex; flex-direction:column; gap:30px;")}>
      <section>
        <Rubrique
          titre="Signalements citoyens"
          vers={PAGES.signalements}
          action="Ouvrir la file"
        />

        {dossiers === null ? (
          <Panne quoi="Les signalements n'ont pas pu être comptés. Vérifie qu'ADMIN_TOKEN a la lecture de yombal_signalement." />
        ) : (
          <div style={s(GRILLE)}>
            <Nombre valeur={total} libelle="dossiers reçus" grand />
            <Nombre
              valeur={aTraiter}
              libelle="à traiter — neufs et en vérification"
              ton={aTraiter > 0 ? "var(--rouge)" : "var(--tertiaire)"}
              grand
            />
            <Nombre
              valeur={dossiers.documente ?? 0}
              libelle="documentés, prêts à partir"
              ton="var(--vert-fonce)"
            />
            <Nombre
              valeur={dossiers.transmis ?? 0}
              libelle="transmis aux autorités"
              ton="var(--vert)"
            />
            <Repartition compteurs={dossiers} />
          </div>
        )}
      </section>

      <section>
        <Rubrique
          titre="Liste de diffusion"
          vers={PAGES.abonnes}
          action="Ouvrir les abonnés"
        />

        {liste === null ? (
          <Panne quoi="La liste de diffusion n'a pas pu être lue. Vérifie ADMIN_TOKEN et ses droits de lecture sur yombal_register." />
        ) : (
          <div style={s(GRILLE)}>
            <Nombre valeur={liste.total} libelle="abonnés" grand />
            <Nombre
              valeur={liste.enAttente}
              libelle="en attente d'envoi"
              ton={liste.enAttente > 0 ? "var(--vert)" : "var(--tertiaire)"}
              grand
            />
            <Nombre valeur={liste.servis} libelle="déjà servis" ton="var(--tertiaire)" />
            <Semaine parJour={liste.parJour} />
          </div>
        )}
      </section>
    </div>
  );
}
