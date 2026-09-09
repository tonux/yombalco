"use client";

import { useEffect, useState } from "react";
import { CompteARebours } from "@/components/bientot/compte-a-rebours";
import { useEtatVeille } from "@/components/sondel/etat";
import { s, sx } from "@/lib/poc/style";
import {
  DEBUT_VEILLE,
  LEGENDE,
  MOTS_DIESE,
  type EtatVeille,
} from "@/lib/sondel";

/**
 * Les deux morceaux vivants de la page de la veille : le décompte qui change
 * de discours trois fois, et la légende qu'on emporte en un geste.
 *
 * Le reste de la page est du texte, rendu par le serveur. Seuls ces deux blocs
 * ont besoin du navigateur — l'un parce qu'il compte les secondes, l'autre
 * parce qu'il écrit dans le presse-papiers.
 */

const TITRE_POLICE = "font-family:var(--font-titre),var(--font-corps),sans-serif;";

/* ---------------------------------------------------------------------------
   Le décompte et son discours
   --------------------------------------------------------------------------- */

/** Ce que la page dit selon l'heure qu'il est. */
const DISCOURS = {
  avant: {
    etiquette: "Rendez-vous dans",
    /* Aucune promesse d'action ici : le visiteur qui arrive trois jours avant
       n'a rien à faire tout de suite, sinon retenir la date. */
    note: "Note la date, prépare une bougie, et préviens autour de toi.",
  },
  pendant: {
    etiquette: "C'est maintenant",
    note: "Éteins tes lumières, allume ta bougie, filme et poste.",
  },
  apres: {
    etiquette: "La veille est passée",
    note: "Les vidéos publiées restent en ligne — le mot d'ordre, lui, ne s'éteint pas.",
  },
} as const;

export function EnTeteVeille({ etatInitial }: { etatInitial: EtatVeille }) {
  const etat = useEtatVeille(etatInitial);
  const { etiquette, note } = DISCOURS[etat];
  const enCours = etat === "pendant";

  return (
    <div style={s("display:flex; flex-direction:column; align-items:center; gap:14px; text-align:center;")}>
      <span
        style={sx(
          TITRE_POLICE +
            " display:inline-flex; align-items:center; gap:9px; font-size:11.5px;" +
            " font-weight:800; letter-spacing:.16em; text-transform:uppercase;",
          { color: enCours ? "var(--rouge)" : "var(--jaune)" },
        )}
      >
        {enCours ? (
          <span
            aria-hidden="true"
            style={s("width:9px; height:9px; border-radius:999px; background:var(--rouge); display:block; animation:jp-battement 1.4s ease-in-out infinite;")}
          />
        ) : null}
        {etiquette}
      </span>

      {/* Le décompte n'a plus de sens une fois 20h passées : pendant les cinq
          minutes, c'est la consigne qui compte ; après, plus rien à attendre.

          Il garde ses couleurs d'origine — chiffres verts sur blocs blancs —
          et non le jaune du reste de la page : les blocs de la grande taille
          ont un fond blanc, et du jaune posé dessus ne se lirait plus. Sur le
          noir, ces quatre blocs allumés sont d'ailleurs à leur place. */}
      {etat === "avant" ? <CompteARebours date={DEBUT_VEILLE} /> : null}

      <p style={s("margin:0; max-width:460px; font-size:15.5px; line-height:1.6; color:rgba(255,255,255,.76); text-wrap:pretty;")}>
        {note}
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   L'appel, au bon temps
   --------------------------------------------------------------------------- */

/**
 * Le cri de ralliement de l'affiche, et ce qu'il devient une fois la veille
 * passée.
 *
 * Sans cette bascule, la page continuerait d'appeler à relever un challenge
 * terminé, juste au-dessus de consignes à l'impératif — le lecteur du lundi ne
 * saurait pas s'il a raté quelque chose ou s'il doit sortir une bougie. Les
 * consignes, elles, restent affichées : ce sont les instructions telles
 * qu'elles ont été données, et une campagne les archive au lieu de les effacer.
 */
export function TitreParticipation({
  etatInitial,
}: {
  etatInitial: EtatVeille;
}) {
  const passee = useEtatVeille(etatInitial) === "apres";

  return (
    <>
      <p style={s("margin:0 0 22px; " + TITRE_POLICE + " font-size:clamp(20px,4.4vw,28px); font-weight:800; letter-spacing:-.02em; line-height:1.15; color:var(--vert); text-transform:uppercase; text-align:center; text-wrap:balance;")}>
        {passee
          ? "Merci à tous ceux qui ont relevé le challenge !"
          : "Toi aussi, relève le challenge !"}
      </p>

      {passee ? (
        <p style={s("margin:0 0 22px; font-size:14.5px; line-height:1.6; color:rgba(255,255,255,.6); text-align:center; text-wrap:pretty;")}>
          La veille est passée. Les consignes ci-dessous restent affichées
          telles qu&apos;elles ont été données ce soir-là.
        </p>
      ) : null}
    </>
  );
}

/* ---------------------------------------------------------------------------
   La légende à emporter
   --------------------------------------------------------------------------- */

/**
 * Les mots-dièse, et un bouton pour les prendre.
 *
 * Sans lui, chacun les retape — et c'est là que la casse chameau se perd, que
 * le second mot-dièse est oublié, et qu'une partie des vidéos devient
 * introuvable. Un hashtag mal recopié est une vidéo qui ne compte pas.
 *
 * Les mots restent affichés et sélectionnables : le presse-papiers n'est pas
 * accessible partout — il exige un contexte sécurisé, et certains navigateurs
 * embarqués (celui d'Instagram, celui de TikTok) le refusent. Le bouton dit
 * alors ce qu'il n'a pas pu faire au lieu de faire mine d'avoir réussi.
 */
export function Legende() {
  const [etat, setEtat] = useState<"repos" | "copie" | "echec">("repos");

  /* Le retour à l'état de repos est effacé si le bouton est repressé entre
     temps : sans ce nettoyage, la première minuterie viendrait éteindre la
     confirmation de la seconde copie. */
  useEffect(() => {
    if (etat === "repos") return;
    const minuterie = setTimeout(() => setEtat("repos"), 2600);
    return () => clearTimeout(minuterie);
  }, [etat]);

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(LEGENDE);
      setEtat("copie");
    } catch {
      setEtat("echec");
    }
  };

  return (
    <div style={s("display:flex; align-items:center; gap:12px; flex-wrap:wrap;")}>
      <div style={s("display:flex; gap:8px; flex-wrap:wrap;")}>
        {MOTS_DIESE.map((mot) => (
          <code
            key={mot}
            style={s("padding:8px 13px; border-radius:var(--r-pastille); background:rgba(255,255,255,.07); border:1px solid rgba(255,255,255,.18); font-family:inherit; " + TITRE_POLICE + " font-size:14px; font-weight:800; color:var(--jaune);")}
          >
            {mot}
          </code>
        ))}
      </div>

      <button
        type="button"
        onClick={copier}
        style={sx(
          "min-height:44px; padding:0 18px; border-radius:var(--r-bouton);" +
            " font-size:14px; font-weight:800; cursor:pointer;",
          etat === "copie"
            ? { background: "var(--vert)", color: "#fff" }
            : { background: "var(--jaune)", color: "var(--noir)" },
        )}
      >
        {etat === "copie"
          ? "Copié ✓"
          : etat === "echec"
            ? "Copie impossible — sélectionne le texte"
            : "Copier les hashtags"}
      </button>

      {/* La confirmation est annoncée aux lecteurs d'écran, que le changement
          de couleur du bouton laisserait sans nouvelle. */}
      <span role="status" style={s("position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap;")}>
        {etat === "copie"
          ? `${LEGENDE} copié dans le presse-papiers.`
          : etat === "echec"
            ? "La copie automatique a échoué. Sélectionne et copie les mots-dièse à la main."
            : ""}
      </span>
    </div>
  );
}
