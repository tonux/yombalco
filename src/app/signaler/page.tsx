import type { Metadata } from "next";
import { Formulaire } from "@/components/signaler/formulaire";
import { Verrouillage } from "@/components/poc/logo";
import { s } from "@/lib/poc/style";
import { LiensLegaux } from "@/components/legal/liens";

/* La page est ouverte même quand la racine affiche encore l'attente : le
   signalement est le premier service réellement en service, il ne dépend pas
   de l'ouverture de la plateforme. */
export const metadata: Metadata = {
  title: "Signaler — #30JoursPourLeJustePrix",
  description:
    "Signale un prix abusif, un abus ou un manquement. Les signalements sont collectés, documentés et transmis aux autorités compétentes, sans distinction de secteur, de marque, d'entreprise ou de service, public comme privé.",
};

/**
 * L'engagement, énoncé avant le formulaire et non après.
 *
 * Quelqu'un qui hésite à signaler veut savoir où part ce qu'il écrit avant de
 * l'écrire. Le dire une fois, en tête, vaut mieux qu'une mention légale en bas
 * de page que personne n'ouvre.
 */
const ENGAGEMENT = [
  "Les signalements sont collectés, documentés et transmis aux autorités compétentes.",
  "Sans distinction de secteur, de marque, d'entreprise ou de service, public comme privé.",
];

export default function PageSignaler() {
  return (
    <div
      className="charte"
      style={s("min-height:100vh; display:flex; flex-direction:column; background:var(--fond); color:var(--texte); font-family:var(--font-corps),Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased;")}
    >
      <div style={s("height:10px; background:var(--ruban);")} />

      <header style={s("background:var(--carte); border-bottom:1px solid var(--bordure);")}>
        <div style={s("width:100%; max-width:680px; margin:0 auto; padding:16px 20px; display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap;")}>
          <a href="/" style={s("display:block; text-decoration:none;")}>
            <Verrouillage taille="clamp(19px,4.4vw,24px)" trait="1.8px" />
          </a>
          <div style={s("display:flex; align-items:center; gap:16px;")}>
            {/* Quelqu'un qui a déjà signalé arrive ici par réflexe : le suivi
                doit être atteignable sans repasser par l'accueil. */}
            <a
              href="/suivi"
              style={s("font-size:13.5px; font-weight:600; color:var(--vert); text-decoration:none;")}
            >
              Suivre un signalement
            </a>
            <a
              href="/"
              style={s("font-size:13.5px; font-weight:600; color:var(--tertiaire); text-decoration:none;")}
            >
              ← Accueil
            </a>
          </div>
        </div>
      </header>

      <main style={s("width:100%; max-width:680px; margin:0 auto; padding:28px 20px 48px;")}>
        <div style={s("margin-bottom:22px;")}>
          <span style={s("display:inline-flex; align-items:center; gap:9px; border:var(--trait) solid var(--noir); border-radius:999px; padding:8px 15px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; background:var(--jaune); color:var(--noir);")}>
            <span
              aria-hidden="true"
              style={s("width:8px; height:8px; border-radius:999px; background:var(--rouge); display:block;")}
            />
            Signalement ouvert
          </span>

          <h1 style={s("margin:16px 0 12px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:clamp(28px,6vw,40px); font-weight:800; letter-spacing:-.035em; line-height:1.08; color:var(--noir); text-wrap:pretty;")}>
            Signale ce que tu constates
          </h1>

          {ENGAGEMENT.map((phrase) => (
            <p
              key={phrase}
              style={s("margin:0 0 8px; font-size:16px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}
            >
              {phrase}
            </p>
          ))}

          <p style={s("margin:14px 0 0; font-size:13.5px; line-height:1.6; color:var(--tertiaire);")}>
            Quatre minutes suffisent. Seul le nom du produit ou du service est
            obligatoire, avec au moins une preuve : une photo, quelques lignes,
            ou une note vocale.
          </p>
        </div>

        <Formulaire />
      </main>

      <footer style={s("margin-top:auto; border-top:1px solid var(--bordure); background:var(--carte); padding:20px; display:flex; gap:14px; justify-content:center; flex-wrap:wrap; font-size:13px; color:var(--tertiaire); text-align:center;")}>
        <span>Yombalco · 30JPLJP · une campagne citoyenne</span>
        <span style={s("color:var(--desactive-fond);")}>·</span>
        <span>Sénégal — plateforme citoyenne de suivi des prix</span>
        <span style={s("color:var(--desactive-fond);")}>·</span>
        <LiensLegaux />
      </footer>
    </div>
  );
}
