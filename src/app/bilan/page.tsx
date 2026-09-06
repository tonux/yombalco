import type { Metadata } from "next";
import { Comptes } from "@/components/bilan/comptes";
import { Verrouillage } from "@/components/poc/logo";
import { LiensLegaux } from "@/components/legal/liens";
import { NousContacter } from "@/components/contact/nous-contacter";
import { s } from "@/lib/poc/style";
import { ARRETE_AU, RESTE, enToutesLettres, francs } from "@/lib/bilan";
import { EDITEUR } from "@/lib/legal";

/**
 * Le bilan financier public.
 *
 * Une campagne qui demande des comptes aux autres doit rendre les siens, et les
 * rendre au même endroit que le reste : pas dans une image partagée un soir sur
 * les réseaux et introuvable le lendemain, mais à une adresse stable qu'on peut
 * citer, revenir consulter et comparer d'une semaine à l'autre. L'affiche reste
 * en bas de page — c'est elle qui circule, et il faut pouvoir vérifier qu'elle
 * dit la même chose que la page.
 */

export const metadata: Metadata = {
  title: "Bilan financier — #30JoursPourLeJustePrix",
  description:
    "Ce qui a été collecté, ce qui a été dépensé, ce qui reste en caisse. Le compte de la campagne citoyenne, poste par poste, arrêté à date.",
};

const AFFICHE = "/assets/images/bilan.png";

/* Ce que la page promet, et ce qu'elle ne promet pas. Dit avant les chiffres :
   qui vient vérifier des comptes veut d'abord savoir qui les tient. */
const METHODE = [
  "Chaque franc entré et chaque franc sorti figure ci-dessus, à son poste, sans regroupement.",
  "Les totaux sont calculés à partir du détail affiché : ils ne peuvent pas s'en écarter.",
  "Le matériel prêté ou donné apparaît, mais n'entre dans aucun total — il n'a coûté ni rapporté d'argent.",
  "Le bilan est arrêté à une date, affichée en tête. Il est repris à chaque nouvelle dépense ou recette.",
];

export default function PageBilan() {
  return (
    <div
      className="charte"
      style={s("min-height:100vh; display:flex; flex-direction:column; background:var(--fond); color:var(--texte); font-family:var(--font-corps),Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased;")}
    >
      <div style={s("height:10px; background:var(--ruban);")} />

      <header style={s("background:var(--carte); border-bottom:1px solid var(--bordure);")}>
        <div style={s("width:100%; max-width:860px; margin:0 auto; padding:16px 20px; display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap;")}>
          <a href="/" style={s("display:block; text-decoration:none;")}>
            <Verrouillage taille="clamp(19px,4.4vw,24px)" trait="1.8px" />
          </a>
          <div style={s("display:flex; align-items:center; gap:16px;")}>
            <a
              href="/signaler"
              style={s("font-size:13.5px; font-weight:600; color:var(--vert); text-decoration:none;")}
            >
              Signaler un abus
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

      <main style={s("width:100%; max-width:860px; margin:0 auto; padding:28px 20px 48px;")}>
        <div style={s("margin-bottom:24px;")}>
          <span style={s("display:inline-flex; align-items:center; gap:9px; border:var(--trait) solid var(--noir); border-radius:999px; padding:8px 15px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; background:var(--jaune); color:var(--noir);")}>
            <span
              aria-hidden="true"
              style={s("width:8px; height:8px; border-radius:999px; background:var(--vert); display:block;")}
            />
            Transparence
          </span>

          <h1 style={s("margin:16px 0 12px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:clamp(28px,6vw,40px); font-weight:800; letter-spacing:-.035em; line-height:1.08; color:var(--noir); text-wrap:pretty;")}>
            Où va l&apos;argent de la campagne
          </h1>

          <p style={s("margin:0 0 8px; font-size:16px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
            Nous demandons des comptes sur les prix. Nous rendons les nôtres.
            Voici ce qui a été collecté, ce qui a été dépensé et ce qui reste en
            caisse — poste par poste, sans rien agréger.
          </p>

          <p style={s("margin:14px 0 0; font-size:13.5px; line-height:1.6; color:var(--tertiaire);")}>
            Comptes arrêtés au{" "}
            <strong style={s("color:var(--texte-2);")}>
              {enToutesLettres(ARRETE_AU)}
            </strong>
            . Montants en francs CFA.
          </p>
        </div>

        <Comptes />

        <section style={s("margin-top:26px; background:var(--carte); border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:20px 22px;")}>
          <h2 style={s("margin:0 0 12px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:17px; font-weight:800; letter-spacing:-.015em; color:var(--noir);")}>
            Comment ce bilan est tenu
          </h2>
          <ul style={s("margin:0; padding-left:19px; display:flex; flex-direction:column; gap:8px; font-size:14.5px; line-height:1.65; color:var(--texte-2);")}>
            {METHODE.map((regle) => (
              <li key={regle} style={s("text-wrap:pretty;")}>
                {regle}
              </li>
            ))}
          </ul>

          <p style={s("margin:16px 0 0; font-size:13.5px; line-height:1.65; color:var(--tertiaire); text-wrap:pretty;")}>
            Une ligne te paraît incomplète ou tu veux voir une pièce
            justificative ? Écris à{" "}
            <a
              href={`mailto:${EDITEUR.courriel}`}
              style={s("color:var(--vert); font-weight:700;")}
            >
              {EDITEUR.courriel}
            </a>
            . La campagne est portée par des bénévoles : les comptes sont tenus à
            la main, et une erreur signalée est corrigée ici.
          </p>
        </section>

        {/* L'affiche vient après les chiffres et non avant : elle pèse 3 Mo, et
            la page doit être lisible avant qu'elle soit chargée. `lazy` fait le
            reste — sur une connexion mobile, elle ne se télécharge que si l'on
            descend jusqu'à elle. */}
        <section style={s("margin-top:26px;")}>
          <h2 style={s("margin:0 0 6px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:17px; font-weight:800; letter-spacing:-.015em; color:var(--noir);")}>
            L&apos;affiche à partager
          </h2>
          <p style={s("margin:0 0 14px; font-size:13.5px; line-height:1.6; color:var(--tertiaire); text-wrap:pretty;")}>
            La même chose en une image, pour les réseaux et les groupes.{" "}
            <a href={AFFICHE} target="_blank" rel="noopener noreferrer" style={s("color:var(--vert); font-weight:700;")}>
              Ouvrir en grand
            </a>
          </p>

          <a
            href={AFFICHE}
            target="_blank"
            rel="noopener noreferrer"
            style={s("display:block; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); overflow:hidden; background:var(--carte);")}
          >
            {/* Le composant image de Next demanderait une optimisation au
                serveur pour un visuel qui n'est affiché qu'une fois, tout en
                bas ; la balise simple suffit et n'ajoute rien au build. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={AFFICHE}
              alt={`Bilan de la campagne au ${enToutesLettres(ARRETE_AU)} : reste disponible ${francs(RESTE)}`}
              width={1534}
              height={2048}
              loading="lazy"
              decoding="async"
              style={s("display:block; width:100%; height:auto;")}
            />
          </a>
        </section>

        {/* Le contact ferme la page, après l'affiche : qui descend jusqu'au bout
            d'un bilan est précisément celui qui a une question à poser. */}
        <div style={s("margin-top:26px;")}>
          <NousContacter chapeau="Une question sur les comptes, une pièce justificative à demander, ou une nouvelle à nous signaler." />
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
