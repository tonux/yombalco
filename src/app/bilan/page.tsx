import type { Metadata } from "next";
import { Comptes } from "@/components/bilan/comptes";
import { Mobilisation } from "@/components/bilan/mobilisation";
import { Verrouillage } from "@/components/poc/logo";
import { LiensLegaux } from "@/components/legal/liens";
import { NousContacter } from "@/components/contact/nous-contacter";
import { s } from "@/lib/poc/style";
import { ARRETE_AU, RESTE, enToutesLettres, francs } from "@/lib/bilan";
import {
  ARRETE_AU_MOBILISATION,
  JOURS_COUVERTS,
  MARCHE,
} from "@/lib/mobilisation";
import { EDITEUR } from "@/lib/legal";

/**
 * Le bilan public de la campagne.
 *
 * Il se rend en deux temps, et les deux sont sur la même page : ce que la
 * mobilisation a produit, puis ce qu'elle a coûté. Une campagne qui demande
 * des comptes aux autres doit rendre les siens, et les rendre au même endroit
 * que le reste : pas dans une image partagée un soir sur les réseaux et
 * introuvable le lendemain, mais à une adresse stable qu'on peut citer,
 * revenir consulter et comparer d'une semaine à l'autre. Les affiches restent
 * en bas de chaque partie — ce sont elles qui circulent, et il faut pouvoir
 * vérifier qu'elles disent la même chose que la page.
 */

export const metadata: Metadata = {
  title: "Bilan de la campagne — #30JoursPourLeJustePrix",
  description:
    "Ce que la mobilisation citoyenne a produit en sept jours, et ce que la campagne a collecté et dépensé, poste par poste. Le bilan public, arrêté à date.",
};

const AFFICHE_MOBILISATION = "/assets/images/bilan-mobilisation.jpeg";
const AFFICHE_COMPTES = "/assets/images/bilan.png";

/* Ce que la page promet, et ce qu'elle ne promet pas. Dit avant les chiffres :
   qui vient vérifier des comptes veut d'abord savoir qui les tient. */
const METHODE = [
  "Chaque franc entré et chaque franc sorti figure ci-dessus, à son poste, sans regroupement.",
  "Les totaux sont calculés à partir du détail affiché : ils ne peuvent pas s'en écarter.",
  "Le matériel prêté ou donné apparaît, mais n'entre dans aucun total — il n'a coûté ni rapporté d'argent.",
  "Le bilan est arrêté à une date, affichée en tête. Il est repris à chaque nouvelle dépense ou recette.",
];

/* Les deux parties sont longues ; le sommaire évite d'avoir à faire défiler
   toute la mobilisation pour trouver les comptes, et inversement. Les ancres
   sont celles des deux titres de partie. */
const SOMMAIRE = [
  { href: "#mobilisation", texte: "La mobilisation" },
  { href: "#comptes", texte: "Les comptes" },
];

const TITRE_POLICE = "font-family:var(--font-titre),var(--font-corps),sans-serif;";

/** Le titre d'une des deux parties, avec son rang et sa date d'arrêté. */
function Partie({
  id,
  rang,
  titre,
  chapeau,
  arrete,
}: {
  id: string;
  rang: string;
  titre: string;
  chapeau: string;
  arrete: string;
}) {
  return (
    <div style={s("margin-bottom:18px;")}>
      <span style={s("display:inline-flex; align-items:center; gap:9px; border-radius:999px; padding:6px 13px; " + TITRE_POLICE + " font-size:11px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; background:var(--vert-tres-clair); border:1px solid var(--vert-bordure); color:var(--vert-fonce);")}>
        {rang}
      </span>

      {/* `scroll-margin-top` : sans lui, un saut depuis le sommaire colle le
          titre au bord haut de la fenêtre et la pastille passe dessous. */}
      <h2
        id={id}
        style={s("margin:12px 0 8px; scroll-margin-top:16px; " + TITRE_POLICE + " font-size:clamp(22px,4.4vw,30px); font-weight:800; letter-spacing:-.03em; line-height:1.12; color:var(--noir); text-wrap:pretty;")}
      >
        {titre}
      </h2>

      <p style={s("margin:0; font-size:15.5px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
        {chapeau}
      </p>

      <p style={s("margin:10px 0 0; font-size:13px; line-height:1.6; color:var(--tertiaire);")}>
        {arrete}
      </p>
    </div>
  );
}

/**
 * Une affiche, sous la partie qu'elle résume.
 *
 * Elle vient après les chiffres et non avant : celle des comptes pèse 3 Mo, et
 * la page doit être lisible avant qu'elle soit chargée. `lazy` fait le reste —
 * sur une connexion mobile, elle ne se télécharge que si l'on descend jusqu'à
 * elle.
 */
function Affiche({
  src,
  alt,
  largeur,
  hauteur,
  chapeau,
}: {
  src: string;
  alt: string;
  largeur: number;
  hauteur: number;
  chapeau: string;
}) {
  return (
    <section style={s("margin-top:22px;")}>
      <h3 style={s("margin:0 0 6px; " + TITRE_POLICE + " font-size:16px; font-weight:800; letter-spacing:-.015em; color:var(--noir);")}>
        L&apos;affiche à partager
      </h3>
      <p style={s("margin:0 0 14px; font-size:13.5px; line-height:1.6; color:var(--tertiaire); text-wrap:pretty;")}>
        {chapeau}{" "}
        <a href={src} target="_blank" rel="noopener noreferrer" style={s("color:var(--vert); font-weight:700;")}>
          Ouvrir en grand
        </a>
      </p>

      <a
        href={src}
        target="_blank"
        rel="noopener noreferrer"
        style={s("display:block; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); overflow:hidden; background:var(--carte);")}
      >
        {/* Le composant image de Next demanderait une optimisation au serveur
            pour un visuel qui n'est affiché qu'une fois, tout en bas de sa
            partie ; la balise simple suffit et n'ajoute rien au build. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          width={largeur}
          height={hauteur}
          loading="lazy"
          decoding="async"
          style={s("display:block; width:100%; height:auto;")}
        />
      </a>
    </section>
  );
}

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
        <div style={s("margin-bottom:26px;")}>
          <span style={s("display:inline-flex; align-items:center; gap:9px; border:var(--trait) solid var(--noir); border-radius:999px; padding:8px 15px; " + TITRE_POLICE + " font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; background:var(--jaune); color:var(--noir);")}>
            <span
              aria-hidden="true"
              style={s("width:8px; height:8px; border-radius:999px; background:var(--vert); display:block;")}
            />
            Transparence
          </span>

          <h1 style={s("margin:16px 0 12px; " + TITRE_POLICE + " font-size:clamp(28px,6vw,40px); font-weight:800; letter-spacing:-.035em; line-height:1.08; color:var(--noir); text-wrap:pretty;")}>
            Le bilan de la campagne
          </h1>

          <p style={s("margin:0 0 8px; font-size:16px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
            Nous demandons des comptes sur les prix. Nous rendons les nôtres —
            et nous disons ce que la mobilisation a produit. Ce que les
            citoyens ont signalé, ce que la rue a porté, ce qui a bougé, puis
            ce qui a été collecté et dépensé, poste par poste.
          </p>

          <nav
            aria-label="Sommaire du bilan"
            style={s("margin-top:16px; display:flex; gap:10px; flex-wrap:wrap;")}
          >
            {SOMMAIRE.map(({ href, texte }) => (
              <a
                key={href}
                href={href}
                style={s("display:inline-flex; align-items:center; min-height:38px; padding:0 15px; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bouton); background:var(--carte); font-size:13.5px; font-weight:700; color:var(--texte-2); text-decoration:none;")}
              >
                {texte}
              </a>
            ))}
          </nav>
        </div>

        {/* ------------------------------------------------------------------
            Ce que la mobilisation a produit
            ------------------------------------------------------------------ */}
        <Partie
          id="mobilisation"
          rang={`Partie 1 · ${JOURS_COUVERTS} jours de mobilisation`}
          titre="Ce que la mobilisation a produit"
          chapeau="Les inscriptions, les signalements reçus, l'audience gagnée sur les réseaux, les annonces intervenues dans le contexte de la campagne, et la marche citoyenne."
          arrete={`Relevés arrêtés au ${enToutesLettres(ARRETE_AU_MOBILISATION)}.`}
        />

        <Mobilisation />

        <Affiche
          src={AFFICHE_MOBILISATION}
          alt={`Bilan de ${JOURS_COUVERTS} jours de mobilisation : plus de 7 000 inscrits, 470 signalements, 6,94 millions de vues et la marche « ${MARCHE.nom} »`}
          largeur={852}
          hauteur={1280}
          chapeau="La même chose en une image, pour les réseaux et les groupes."
        />

        {/* ------------------------------------------------------------------
            Ce que la campagne a coûté
            ------------------------------------------------------------------ */}
        <div style={s("margin-top:40px; padding-top:32px; border-top:var(--trait) solid var(--noir);")}>
          <Partie
            id="comptes"
            rang="Partie 2 · les comptes"
            titre="Où va l'argent de la campagne"
            chapeau="Ce qui a été collecté, ce qui a été dépensé et ce qui reste en caisse — poste par poste, sans rien agréger."
            arrete={`Comptes arrêtés au ${enToutesLettres(ARRETE_AU)}. Montants en francs CFA.`}
          />

          <Comptes />

          <section style={s("margin-top:22px; background:var(--carte); border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:20px 22px;")}>
            <h3 style={s("margin:0 0 12px; " + TITRE_POLICE + " font-size:17px; font-weight:800; letter-spacing:-.015em; color:var(--noir);")}>
              Comment ce bilan est tenu
            </h3>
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
              . La campagne est portée par des bénévoles : les comptes sont
              tenus à la main, et une erreur signalée est corrigée ici.
            </p>
          </section>

          <Affiche
            src={AFFICHE_COMPTES}
            alt={`Bilan de la campagne au ${enToutesLettres(ARRETE_AU)} : reste disponible ${francs(RESTE)}`}
            largeur={1534}
            hauteur={2048}
            chapeau="Les comptes en une image, pour les réseaux et les groupes."
          />
        </div>

        {/* Le contact ferme la page, après les affiches : qui descend jusqu'au
            bout d'un bilan est précisément celui qui a une question à poser. */}
        <div style={s("margin-top:32px;")}>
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
