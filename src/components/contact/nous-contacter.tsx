import { s } from "@/lib/poc/style";
import { Reseaux } from "@/components/contact/reseaux";
import { EDITEUR } from "@/lib/legal";

/**
 * Le bloc « nous contacter », posé au bas des pages publiques.
 *
 * Il rassemble les trois manières de joindre la campagne : l'écrit qui laisse
 * une trace (le courriel), la voix (le téléphone) et les réseaux, où se passe
 * l'essentiel de la vie publique de la campagne. Les avoir dans un seul
 * composant évite qu'un compte ouvert plus tard n'apparaisse que sur une page.
 *
 * Le signalement n'y figure pas volontairement : il a son formulaire, sa
 * référence et son suivi. Le renvoyer ici laisserait croire qu'un abus se
 * signale par courriel, alors que rien ne serait alors ni tracé ni suivi.
 */
export function NousContacter({
  chapeau = "Pour une question, une précision ou une pièce à nous transmettre.",
}: {
  chapeau?: string;
}) {
  return (
    <section style={s("background:var(--carte); border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:22px; text-align:center;")}>
      <h2 style={s("margin:0 0 6px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:17px; font-weight:800; letter-spacing:-.015em; color:var(--noir);")}>
        Nous contacter
      </h2>

      <p style={s("margin:0 0 16px; font-size:13.5px; line-height:1.6; color:var(--tertiaire); text-wrap:pretty;")}>
        {chapeau}
      </p>

      <div style={s("display:flex; flex-wrap:wrap; justify-content:center; gap:8px 20px; margin-bottom:18px; font-size:14.5px;")}>
        <a
          href={`mailto:${EDITEUR.courriel}`}
          style={s("color:var(--vert); font-weight:700;")}
        >
          {EDITEUR.courriel}
        </a>
        <a
          href={`tel:${EDITEUR.telephone.replace(/\s/g, "")}`}
          style={s("color:var(--vert); font-weight:700;")}
        >
          {EDITEUR.telephone}
        </a>
      </div>

      <p style={s("margin:0 0 12px; font-size:11.5px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--tertiaire);")}>
        Nous suivre
      </p>

      <Reseaux />
    </section>
  );
}
