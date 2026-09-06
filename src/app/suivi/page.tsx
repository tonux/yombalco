import type { Metadata } from "next";
import { Recherche } from "@/components/suivi/recherche";
import { Verrouillage } from "@/components/poc/logo";
import { s } from "@/lib/poc/style";
import { LiensLegaux } from "@/components/legal/liens";
import { NousContacter } from "@/components/contact/nous-contacter";

export const metadata: Metadata = {
  title: "Suivre un signalement — #30JoursPourLeJustePrix",
  description:
    "Entre la référence reçue après ton envoi pour voir où en est ton signalement : reçu, en vérification, documenté ou transmis aux autorités.",
  /* La page ne mène nulle part sans une référence en main : rien à indexer, et
     un moteur qui la parcourrait n'aurait de toute façon rien à y lire. */
  robots: { index: false, follow: true },
};

export default function PageSuivi() {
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
          <a
            href="/"
            style={s("font-size:13.5px; font-weight:600; color:var(--tertiaire); text-decoration:none;")}
          >
            ← Accueil
          </a>
        </div>
      </header>

      <main style={s("width:100%; max-width:680px; margin:0 auto; padding:28px 20px 48px;")}>
        <div style={s("margin-bottom:22px;")}>
          <h1 style={s("margin:0 0 12px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:clamp(28px,6vw,40px); font-weight:800; letter-spacing:-.035em; line-height:1.08; color:var(--noir); text-wrap:pretty;")}>
            Où en est ton signalement
          </h1>

          <p style={s("margin:0 0 8px; font-size:16px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
            Entre la référence reçue juste après ton envoi. Elle suffit, même si
            tu as signalé anonymement.
          </p>

          <p style={s("margin:14px 0 0; font-size:13.5px; line-height:1.6; color:var(--tertiaire);")}>
            Cette page ne montre que l&apos;avancement du dossier : ni ton récit,
            ni tes photos, ni ton contact n&apos;y apparaissent — la référence
            seule ne doit rien apprendre à qui la trouverait.
          </p>
        </div>

        <Recherche />

        <p style={s("margin:22px 0 0; font-size:13.5px; line-height:1.6; color:var(--tertiaire); text-align:center;")}>
          Référence perdue ? Elle n&apos;est donnée qu&apos;une fois et
          n&apos;est retrouvable ni par ton nom ni par ton numéro — c&apos;est ce
          qui protège les signalements anonymes.{" "}
          <a href="/signaler" style={s("color:var(--vert); font-weight:700;")}>
            Déposer un nouveau signalement
          </a>
          .
        </p>

        {/* C'est la page où l'on arrive bloqué — référence perdue, dossier qui
            n'avance pas. Y laisser un moyen de joindre quelqu'un vaut mieux que
            de renvoyer vers l'accueil. */}
        <div style={s("margin-top:28px;")}>
          <NousContacter chapeau="Référence perdue, dossier qui n'avance pas, ou simplement une question : écris-nous." />
        </div>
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
