"use client";

import { useActionState } from "react";
import { inscrire } from "@/app/actions";
import { ETAT_INITIAL } from "@/lib/inscription";
import type { EtatVeille } from "@/lib/sondel";
import { s, sx } from "@/lib/poc/style";
import { Verrouillage } from "@/components/poc/logo";
import { BandeauVeille } from "@/components/sondel/bandeau";
import { CarteVeille } from "@/components/sondel/carte";
import { ActeDeux } from "@/components/bientot/acte-deux";
import { Programme } from "@/components/bientot/programme";
import { Memorandum } from "@/components/bientot/memorandum";
import { LiensLegaux } from "@/components/legal/liens";
import { Reseaux } from "@/components/contact/reseaux";

/** Publication d'origine, citée telle quelle. */
const SOURCE = {
  auteur: "Momar Assane",
  url: "https://x.com/Noo_IDcard/status/2093677495228760110",
};

const APPEL = [
  "Et si, durant tout le mois de septembre, nous décidions ensemble de ne plus subir la vie chère en silence ?",
  "Nous lançons officiellement le hashtag #30JoursPourLeJustePrix 🇸🇳",
  "Le plan d'action complet sera communiqué demain.",
  "Il combinera une tournée médiatique, une campagne digitale, des actions sur le terrain et un boycott citoyen ciblé.",
  "Pendant 30 jours, nous allons signaler, comparer, documenter et agir ensemble pour défendre notre pouvoir d'achat.",
  
];

/**
 * La cascade d'entrée. Chaque bloc part 200 ms après le précédent : assez pour
 * que l'œil suive l'ordre de lecture, assez court pour que la page soit posée
 * avant qu'on ait le temps de la trouver lente.
 */
const monte = (retard: string) =>
  `animation:jp-monte .8s cubic-bezier(.16,1,.3,1) ${retard} both;`;

const CARTE =
  "background:var(--carte); border:var(--trait-fin) solid var(--bordure);" +
  " border-radius:var(--r-carte);";

/** Le vert dit que c'est enregistré, le rouge qu'il faut corriger. */
const TON = {
  ok: { bg: "var(--vert-tres-clair)", bord: "var(--vert-bordure)", txt: "var(--vert-fonce)" },
  deja: { bg: "var(--jaune-clair)", bord: "var(--jaune-bordure)", txt: "var(--jaune-texte)" },
  invalide: { bg: "var(--rouge-clair)", bord: "var(--rouge-bordure)", txt: "var(--rouge-fonce)" },
  erreur: { bg: "var(--rouge-clair)", bord: "var(--rouge-bordure)", txt: "var(--rouge-fonce)" },
} as const;

/**
 * La marque, posée à la taille où elle porte la page.
 *
 * Trois mouvements se superposent, du plus lent au plus rapide : un halo jaune
 * qui pulse derrière, la marque qui respire, et un reflet qui la balaie. Le
 * halo et la respiration ne démarrent qu'après l'entrée (1,2 s) pour ne pas se
 * mélanger avec elle.
 *
 * Le PNG de la marque prime ; tant qu'il n'est pas déposé dans `public/`, le
 * verrouillage typographique tient le rôle. La page appelante décide, parce
 * qu'elle seule peut vérifier le fichier avant le rendu.
 */
function Marque({ src }: { src: string | null }) {
  if (!src) {
    return (
      <div style={s("animation:jp-entree 1s cubic-bezier(.16,1,.3,1) .15s both;")}>
        <Verrouillage taille="clamp(21px,4.6vw,38px)" trait="2.5px" />
      </div>
    );
  }

  return (
    <div className="jp-marque" style={s("position:relative; width:min(560px,86vw); animation:jp-entree 1s cubic-bezier(.16,1,.3,1) .15s both;")}>
      {/* Halo : un disque jaune flouté, rentré dans les marges de l'image.
          L'opacité de repos vaut celle du premier plan de l'animation — sans
          elle, une boucle coupée (mouvement réduit) le laisserait à pleine
          intensité au lieu de son état le plus discret. */}
      <div
        aria-hidden="true"
        style={s("position:absolute; inset:6% 8%; border-radius:50%; background:radial-gradient(closest-side, rgba(253,192,3,.30), rgba(253,192,3,0) 70%); filter:blur(18px); opacity:.35; animation:jp-halo 5.5s ease-in-out 1.2s infinite;")}
      />

      <div style={s("position:relative; animation:jp-respire 6s ease-in-out 1.2s infinite;")}>
        {/* Le fichier n'a pas de couche alpha : la page d'attente est blanche,
            l'image s'y pose donc sans tuile ni contour, comme dans la maquette. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt="#30JoursPourLeJustePrix"
          width={1254}
          height={1254}
          style={s("display:block; width:100%; height:auto;")}
        />

        {/* Reflet. `screen` ne fait qu'éclaircir : il glisse sur les aplats
            colorés sans les délaver, et disparaît sur le blanc autour. */}
        <div
          aria-hidden="true"
          style={s("position:absolute; inset:0; overflow:hidden; pointer-events:none; mix-blend-mode:screen;")}
        >
          {/* La position de repos est celle du début de la course, hors cadre :
              animation coupée, le reflet reste dehors au lieu de se figer en
              bande blanche sur la marque. */}
          <div style={s("position:absolute; top:-30%; left:0; width:26%; height:160%; background:linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,.85) 50%, rgba(255,255,255,0) 100%); transform:translateX(-140%) skewX(-18deg); animation:jp-balayage 3.4s cubic-bezier(.5,0,.3,1) 1.6s infinite;")} />
        </div>
      </div>
    </div>
  );
}

export function Bientot({
  logo = null,
  dateLancement,
  etatVeille,
}: {
  logo?: string | null;
  /** Date ISO de l'ouverture, celle que vise le décompte. */
  dateLancement: string;
  /* L'état de la veille est calculé par la page, au rendu serveur, et non ici :
     le navigateur doit trouver au premier rendu exactement ce que le serveur a
     écrit, sans quoi React signale une divergence d'hydratation. */
  etatVeille: EtatVeille;
}) {
  const [etat, action, enCours] = useActionState(inscrire, ETAT_INITIAL);
  const ton = etat.statut === "vide" ? null : TON[etat.statut];

  return (
    <div
      className="charte"
      style={s("min-height:100vh; display:flex; flex-direction:column; background:var(--carte); color:var(--texte); font-family:var(--font-corps),Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased;")}
    >
      {/* Le ruban se déroule depuis la gauche : c'est le premier mouvement de
          la page, et il annonce le drapeau avant tout le reste. 10 px plutôt
          que 8 : l'étoile du jaune a besoin de cette hauteur pour se lire
          comme une étoile et non comme un point vert. */}
      <div style={s("height:10px; background:var(--ruban); transform-origin:left; animation:jp-barre 1.1s cubic-bezier(.2,.8,.2,1) both;")} />

      {/* La veille est le seul contenu de cette page qui expire cette semaine :
          elle passe donc avant la marque elle-même. Le bandeau se retire tout
          seul une fois les cinq minutes écoulées. */}
      <BandeauVeille etatInitial={etatVeille} />

      {/* Deux colonnes au-delà de 1000 px, une seule en dessous : la bascule
          est dans `globals.css`, seul endroit où une requête média est
          possible. L'ordre du balisage est celui du téléphone, et c'est aussi
          celui de la lecture au clavier sur grand écran. */}
      <div className="jp-scene">
        <main className="jp-accueil" style={s("display:flex; flex-direction:column; align-items:center; justify-content:center; gap:34px; padding:48px 0 4px; text-align:center;")}>
          <Marque src={logo} />

          <div style={s(monte(".75s") + " display:flex; flex-direction:column; align-items:center; gap:16px; max-width:640px;")}>
            
              {/* Le signalement n'attend pas l'ouverture : c'est le seul service
              déjà en fonction, et la page d'attente serait un mur sans lui. */}
          <div style={s(monte("1.2s") + " display:flex; flex-direction:column; align-items:center; gap:8px;")}>
            <a
              href="/signaler"
              style={s("display:inline-flex; align-items:center; gap:10px; min-height:54px; padding:0 22px; border:var(--trait) solid var(--noir); border-radius:var(--r-bouton); background:var(--jaune); color:var(--noir); font-size:15.5px; font-weight:700; text-decoration:none;")}
            >
              <span
                aria-hidden="true"
                style={s("width:9px; height:9px; border-radius:999px; background:var(--rouge); display:block;")}
              />
              Signaler un abus maintenant
            </a>
            <span style={s("font-size:12.5px; color:var(--tertiaire);")}>
              Ouvert dès aujourd&apos;hui, anonyme si tu le souhaites.
            </span>
            {/* Le suivi vient après le dépôt dans l'ordre de la page comme dans
                celui de la vie : discret, mais présent — celui qui a déjà
                signalé revient d'abord ici. */}
            <a
              href="/suivi"
              style={s("font-size:12.5px; font-weight:600; color:var(--vert); text-decoration:underline;")}
            >
              Suivre un signalement déjà déposé
            </a>
            {/* Le bilan est le pendant de l'appel : on ne peut pas demander des
                comptes sur les prix sans rendre les siens, et le lien doit être
                sur la page d'accueil, pas seulement dans un partage. */}
            <a
              href="/bilan"
              style={s("font-size:12.5px; font-weight:600; color:var(--vert); text-decoration:underline;")}
            >
              Voir le bilan de la campagne — mobilisation et comptes
            </a>
            <a
              href="/annonces"
              style={s("font-size:12.5px; font-weight:600; color:var(--vert); text-decoration:underline;")}
            >
              Suivre les annonces du gouvernement contre la vie chère
            </a>
            <a
              href="/memorandum"
              style={s("font-size:12.5px; font-weight:600; color:var(--vert); text-decoration:underline;")}
            >
              Lire le mémorandum remis aux autorités
            </a>
          </div>

          <p style={s(monte("1.25s") + " margin:0; max-width:560px; font-size:13px; line-height:1.55; color:var(--tertiaire);")}>
            Les signalements seront collectés, documentés et transmis aux autorités compétentes, sans distinction de secteur, de marque, d'entreprise ou de service, public comme privé.
Cette initiative est entièrement citoyenne.
          </p>

            <h1 className="jp-titre" style={s("margin:0; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:clamp(30px,5.2vw,50px); font-weight:800; letter-spacing:-.035em; line-height:1.05; color:var(--noir); text-wrap:pretty;")}>
              Trente jours pour ne plus subir la vie chère en silence
            </h1>
            <p style={s("margin:0; font-size:clamp(15px,2vw,18px); line-height:1.6; color:var(--texte-3); text-wrap:pretty;")}>
              La plateforme citoyenne: observatoire des prix, vote, campagne
              ciblée et bilan public. Laisse ton adresse pour
              recevoir le plan d&apos;action et l&apos;ouverture.
            </p>
          </div>

         

          <div style={s(monte("1.1s") + " width:100%; max-width:520px; display:flex; flex-direction:column; gap:10px;")}>
            <form
              action={action}
              /* `justify-content` ne sert que sur écran étroit, quand le bouton
                 passe à la ligne : il se centre sous le champ au lieu de se
                 coller à gauche. */
              style={s("display:flex; gap:10px; flex-wrap:wrap; justify-content:center;")}
            >
              {/* Leurre à robots : invisible et hors du parcours au clavier. */}
              <input
                type="text"
                name="site"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={s("position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; border:0;")}
              />
              <label htmlFor="email" style={s("position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap;")}>
                Adresse e-mail
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="ton@adresse.sn"
                aria-describedby={etat.statut === "vide" ? undefined : "retour-inscription"}
                style={s("flex:1; min-width:220px; min-height:54px; padding:0 16px; font-size:16px; font-family:inherit; border:var(--trait) solid var(--desactive-fond); border-radius:var(--r-bouton); background:var(--champ-fond); color:var(--texte); outline:none;")}
              />
              <button
                type="submit"
                disabled={enCours}
                style={sx("min-height:54px; padding:0 24px; border-radius:var(--r-bouton); font-size:16px; font-weight:700;", {
                  background: enCours ? "var(--bordure-claire)" : "var(--vert)",
                  color: enCours ? "var(--desactive-texte)" : "#fff",
                  cursor: enCours ? "wait" : "pointer",
                })}
              >
                {enCours ? "Envoi…" : "Me prévenir"}
              </button>
            </form>

            {/* La hauteur est réservée même sans message : le retour d'envoi ne
                doit pas faire sauter la page sous le curseur. */}
            <p
              id="retour-inscription"
              role="status"
              style={sx("margin:0; min-height:20px; font-size:13.5px; line-height:1.5; text-align:left;", {
                color: ton ? ton.txt : "transparent",
              })}
            >
              {etat.message}
            </p>
          </div>

          {/* Nous suivre. Placé juste après le formulaire : celui qui vient de
              laisser son adresse est aussi celui qui veut les nouvelles entre
              deux e-mails. Les quatre comptes viennent de `lib/reseaux.ts` — il
              n'y a plus de poignée écrite en dur dans cette page. */}
          <div style={s(monte("1.35s") + " display:flex; flex-direction:column; align-items:center; gap:10px; width:100%;")}>
            <span style={s("font-size:12.5px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--tertiaire);")}>
              Nous suivre
            </span>
            {/* La grille des comptes a besoin d'une largeur pour se répartir.
                `align-items:center` sur la colonne réduit sinon la liste à sa
                largeur de contenu, et une grille `auto-fit` sans largeur
                définie retombe sur une seule colonne — les quatre comptes
                s'empilaient. Ce conteneur lui rend la largeur de la colonne :
                ils reprennent leur rangée. */}
            <div style={s("width:100%;")}>
              <Reseaux />
            </div>
          </div>
        </main>

        {/* Le plan d'action passe avant la citation : c'est le seul contenu
            daté de la page, il périme, l'appel non. L'acte en cours ouvre la
            colonne et l'acte accompli la referme — on lit d'abord ce qu'on
            nous demande de faire, ensuite ce qui a déjà eu lieu. Sur grand
            écran, cette colonne défile pour elle-même. */}
        <div style={s("display:flex; flex-direction:column; gap:16px;")}>
          <Memorandum />
          <CarteVeille etatInitial={etatVeille} />
          <ActeDeux />
          <Programme />
        </div>
      </div>

      <footer style={s("border-top:1px solid var(--bordure); padding:20px 28px; display:flex; gap:14px; justify-content:center; flex-wrap:wrap; font-size:13px; color:var(--tertiaire);")}>
        <span>Yombalco · 30JPLJP · une campagne citoyenne</span>
        <span style={s("color:var(--desactive-fond);")}>·</span>
        <span>Sénégal - plateforme citoyenne de suivi des prix</span>
        <span style={s("color:var(--desactive-fond);")}>·</span>
        <LiensLegaux />
      </footer>
    </div>
  );
}
