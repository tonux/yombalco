import type { Metadata } from "next";
import {
  CarteMesure,
  Chiffres,
  Flanc,
  Parcours,
  Puces,
} from "@/components/annonces/tableau";
import { Verrouillage } from "@/components/poc/logo";
import { LiensLegaux } from "@/components/legal/liens";
import { NousContacter } from "@/components/contact/nous-contacter";
import { s } from "@/lib/poc/style";
import { enToutesLettres } from "@/lib/bilan";
import { ARRETE_AU_ANNONCES, MESURES } from "@/lib/annonces";

/**
 * Le tableau de bord des annonces contre la vie chère.
 *
 * Une annonce se partage le soir même ; sa mise en œuvre, elle, se constate
 * des semaines plus tard, quand plus personne ne regarde. Cette page tient
 * l'adresse où l'on revient vérifier : ce qui a été promis, ce qui a été fait,
 * et sur quelle base on l'affirme.
 *
 * Contrairement au bilan, elle prend toute la largeur de l'écran : c'est un
 * tableau de bord, et son parcours en cinq colonnes n'a de sens que s'il se
 * lit d'un seul regard. Sur téléphone, tout se replie en une colonne.
 */

export const metadata: Metadata = {
  title: "Tableau de bord des annonces — #30JoursPourLeJustePrix",
  description:
    "Gel des loyers, importations maraîchères, Observatoire de la vie chère : chaque mesure annoncée contre la vie chère, suivie de l'annonce jusqu'à son effet sur les ménages.",
};

/* Le nombre de jours écoulés depuis chaque annonce dépend du jour où la page
   est lue : figée au build, elle dirait « il y a 1 jour » pendant un mois. */
export const dynamic = "force-dynamic";

const TITRE_POLICE = "font-family:var(--font-titre),var(--font-corps),sans-serif;";

/* Ce que le tableau promet, dit en bas de page pour qui veut le contester. */
const METHODE = [
  "Une annonce ne vaut pas mise en œuvre : toute mesure entre au tableau avec le statut « Annoncé ».",
  "Un statut ne change que sur un élément vérifiable — un texte publié, un constat sur le terrain, une donnée publique — et chaque changement cite sa source dans l'historique.",
  "Les signalements citoyens servent d'alerte : ils déclenchent une vérification, ils ne suffisent pas seuls à faire changer un statut.",
  "Le tableau est arrêté à une date, affichée en tête. Une erreur signalée est corrigée ici.",
];

export default function PageAnnonces() {
  const maintenant = Date.now();

  return (
    <div
      className="charte"
      style={s("min-height:100vh; display:flex; flex-direction:column; background:var(--fond); color:var(--texte); font-family:var(--font-corps),Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased;")}
    >
      <div style={s("height:10px; background:var(--ruban);")} />

      <header style={s("background:var(--carte); border-bottom:1px solid var(--bordure);")}>
        <div className="an-cadre" style={s("padding-block:16px; display:flex; align-items:center; justify-content:space-between; gap:12px 16px; flex-wrap:wrap;")}>
          <a href="/" style={s("display:block; text-decoration:none;")}>
            <Verrouillage taille="clamp(19px,4.4vw,24px)" trait="1.8px" />
          </a>
          <div style={s("display:flex; align-items:center; gap:16px;")}>
            <a href="/bilan" style={s("font-size:13.5px; font-weight:600; color:var(--texte-3); text-decoration:none;")}>
              Bilan
            </a>
            <a href="/signaler" style={s("font-size:13.5px; font-weight:600; color:var(--vert); text-decoration:none;")}>
              Signaler un abus
            </a>
            <a href="/" style={s("font-size:13.5px; font-weight:600; color:var(--tertiaire); text-decoration:none;")}>
              ← Accueil
            </a>
          </div>
        </div>
      </header>

      {/* L'en-tête : la promesse à gauche, les chiffres à droite. */}
      <div className="an-cadre an-hero" style={s("padding-block:28px 24px;")}>
        <div>
          <span style={s("display:inline-flex; align-items:center; gap:9px; border:var(--trait) solid var(--noir); border-radius:999px; padding:8px 15px; " + TITRE_POLICE + " font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; background:var(--jaune); color:var(--noir);")}>
            <span aria-hidden="true" style={s("width:8px; height:8px; border-radius:999px; background:var(--vert); display:block;")} />
            Juste Prix · tableau de bord
          </span>

          <h1 style={s("margin:16px 0 12px; " + TITRE_POLICE + " font-size:clamp(30px,5.4vw,52px); font-weight:800; letter-spacing:-.04em; line-height:1.03; color:var(--noir); text-wrap:balance;")}>
            Les annonces contre la vie chère, suivies jusqu&apos;au panier
          </h1>

          <p style={s("margin:0 0 14px; max-width:620px; font-size:clamp(15.5px,1.8vw,17.5px); line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
            Chaque mesure annoncée par le gouvernement est suivie depuis sa
            déclaration jusqu&apos;à son effet concret sur les ménages. Une
            annonce ne vaut pas encore mise en œuvre.
          </p>

          <ul style={s("margin:0 0 14px; padding:0; list-style:none; display:flex; gap:6px 18px; flex-wrap:wrap; " + TITRE_POLICE + " font-size:12.5px; font-weight:800; letter-spacing:.06em; text-transform:uppercase; color:var(--vert);")}>
            <li>① Mesurer l&apos;annonce</li>
            <li>② Suivre la mise en œuvre</li>
            <li>③ Vérifier les résultats</li>
          </ul>

          <p style={s("margin:0; font-size:13px; color:var(--tertiaire);")}>
            Tableau arrêté au {enToutesLettres(ARRETE_AU_ANNONCES)}.
          </p>
        </div>

        <Chiffres maintenant={maintenant} />
      </div>

      <Puces />

      <main style={s("display:flex; flex-direction:column; gap:36px; padding-block:22px 48px;")}>
        <div className="an-cadre">
          <Parcours />
        </div>

        <div className="an-cadre an-corps">
          <div style={s("display:flex; flex-direction:column; gap:18px; min-width:0;")}>
            <h2 style={s("margin:0; " + TITRE_POLICE + " font-size:clamp(20px,3.4vw,26px); font-weight:800; letter-spacing:-.03em; color:var(--noir);")}>
              Le détail, mesure par mesure
            </h2>

            {MESURES.map((mesure) => (
              <CarteMesure key={mesure.numero} mesure={mesure} maintenant={maintenant} />
            ))}
          </div>

          <Flanc maintenant={maintenant} />
        </div>

        <div className="an-cadre an-pied">
          <section style={s("background:var(--carte); border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:20px 22px;")}>
            <h2 style={s("margin:0 0 12px; " + TITRE_POLICE + " font-size:17px; font-weight:800; letter-spacing:-.015em; color:var(--noir);")}>
              Comment ce tableau est tenu
            </h2>
            <ul style={s("margin:0; padding-left:19px; display:flex; flex-direction:column; gap:8px; font-size:14.5px; line-height:1.65; color:var(--texte-2);")}>
              {METHODE.map((regle) => (
                <li key={regle} style={s("text-wrap:pretty;")}>
                  {regle}
                </li>
              ))}
            </ul>
          </section>

          <NousContacter chapeau="Un arrêté publié, un arrivage constaté, une source à nous transmettre : écris-nous, le tableau est mis à jour." />
        </div>
      </main>

      <footer style={s("margin-top:auto; border-top:1px solid var(--bordure); background:var(--carte); padding:20px; display:flex; gap:8px 14px; justify-content:center; flex-wrap:wrap; font-size:13px; color:var(--tertiaire); text-align:center;")}>
        <span>Yombalco · 30JPLJP · une campagne citoyenne</span>
        <span style={s("color:var(--desactive-fond);")}>·</span>
        <span>Informer · Vérifier · Mesurer · Agir</span>
        <span style={s("color:var(--desactive-fond);")}>·</span>
        <LiensLegaux />
      </footer>
    </div>
  );
}
