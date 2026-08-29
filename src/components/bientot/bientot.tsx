"use client";

import { useActionState } from "react";
import { inscrire } from "@/app/actions";
import { ETAT_INITIAL } from "@/lib/inscription";
import { s, sx } from "@/lib/poc/style";
import { Ruban, Sigle, Verrouillage } from "@/components/poc/logo";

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
  "RT",
];

const PASTILLE =
  "display:inline-flex; align-items:center; border:var(--trait) solid var(--noir);" +
  " border-radius:var(--r-pastille); padding:7px 12px;" +
  " font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:13px;" +
  " font-weight:800; letter-spacing:.02em; text-transform:uppercase;";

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

/** Le PNG de la marque prime ; tant qu'il n'est pas déposé dans `public/`,
    le verrouillage typographique tient le rôle. La page appelante décide,
    parce qu'elle seule peut vérifier le fichier avant le rendu. */
function Logo({ src }: { src: string | null }) {
  if (!src) return <Verrouillage taille="clamp(21px,4.6vw,38px)" trait="2.5px" />;
  // Le fichier n'a pas de couche alpha : posé tel quel sur le fond gris, il
  // laisserait un carré blanc. On l'assume en tuile blanche cernée de noir,
  // ce que la charte demande déjà des éléments porteurs. Le carré source porte
  // de larges marges vides : un cadre un peu moins haut que large les rogne
  // (`cover`, décalé vers le bas) pour que la marque remplisse la tuile.
  return (
    <span style={s("display:inline-block; width:clamp(196px,38vw,278px); aspect-ratio:1.2/1; background:#fff; border:var(--trait) solid var(--noir); border-radius:var(--r-carte); overflow:hidden; line-height:0;")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="#30JoursPourLeJustePrix"
        width={1254}
        height={1254}
        style={s("display:block; width:100%; height:100%; object-fit:cover; object-position:50% 62%;")}
      />
    </span>
  );
}

export function Bientot({ logo = null }: { logo?: string | null }) {
  const [etat, action, enCours] = useActionState(inscrire, ETAT_INITIAL);
  const ton = etat.statut === "vide" ? null : TON[etat.statut];

  return (
    <div
      className="charte"
      style={s("min-height:100vh; display:flex; flex-direction:column; background:var(--fond); color:var(--texte); font-family:var(--font-corps),Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased;")}
    >
      <Ruban hauteur="8px" />

      <main style={s("flex:1; width:100%; max-width:760px; margin:0 auto; padding:44px 20px 64px;")}>
        <div style={s("animation:spIn .3s ease both;")}>
          <Logo src={logo} />

          <div style={s("display:flex; gap:10px; flex-wrap:wrap; margin-top:26px;")}>
            <span style={s(PASTILLE + " background:var(--jaune); color:var(--noir);")}>
              Septembre
            </span>
            <span style={s(PASTILLE + " background:var(--carte); color:var(--noir);")}>
              Plateforme en construction
            </span>
          </div>

          <h1 style={s("margin:22px 0 10px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:clamp(28px,5.4vw,44px); font-weight:800; letter-spacing:-.035em; line-height:1.1; text-wrap:pretty;")}>
            Trente jours pour ne plus subir la vie chère en silence
          </h1>
          <p style={s("margin:0; font-size:17px; line-height:1.6; color:var(--texte-3); max-width:620px; text-wrap:pretty;")}>
            La plateforme citoyenne — observatoire des prix, vote, campagne
            ciblée et bilan public — est en cours de construction. Laisse ton
            adresse pour recevoir le plan d&apos;action et l&apos;ouverture.
          </p>

          {/* L'appel, cité tel qu'il a été publié. */}
          <figure style={s(CARTE + " margin:30px 0 0; padding:26px 28px;")}>
            <blockquote style={s("margin:0; display:flex; flex-direction:column; gap:14px;")}>
              {APPEL.map((paragraphe) => (
                <p
                  key={paragraphe}
                  style={sx("margin:0; line-height:1.6; text-wrap:pretty;", {
                    fontSize: paragraphe === "RT" ? "15px" : "16.5px",
                    fontWeight: paragraphe === "RT" ? 700 : 400,
                    color: paragraphe === "RT" ? "var(--tertiaire)" : "var(--texte-2)",
                  })}
                >
                  {paragraphe}
                </p>
              ))}
            </blockquote>
            <figcaption style={s("margin-top:20px; padding-top:16px; border-top:1px solid var(--bordure-claire); font-size:13.5px; color:var(--tertiaire);")}>
              Publié par{" "}
              <a
                href={SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                style={s("font-weight:700; color:var(--vert);")}
              >
                {SOURCE.auteur}
              </a>{" "}
              sur X ·{" "}
              <a
                href={SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                style={s("color:var(--tertiaire); text-decoration:underline;")}
              >
                voir la publication d&apos;origine
              </a>
            </figcaption>
          </figure>

          {/* Liste de diffusion */}
          <div style={s(CARTE + " margin-top:18px; padding:26px 28px;")}>
            <h2 style={s("margin:0 0 6px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:20px; font-weight:800; letter-spacing:-.02em;")}>
              Être prévenu de l&apos;ouverture
            </h2>
            <p style={s("margin:0 0 18px; font-size:14.5px; line-height:1.55; color:var(--texte-3);")}>
              Une adresse, rien d&apos;autre. Elle ne sert qu&apos;à annoncer le
              plan d&apos;action et l&apos;ouverture de la plateforme, et
              n&apos;est transmise à personne.
            </p>

            <form
              action={action}
              style={s("display:flex; gap:10px; flex-wrap:wrap; align-items:flex-start;")}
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
                style={s("flex:1 1 240px; min-height:52px; padding:0 16px; font-size:16px; font-family:inherit; border:var(--trait) solid var(--desactive-fond); border-radius:var(--r-bouton); background:var(--champ-fond); color:var(--texte); outline:none;")}
              />
              <button
                type="submit"
                disabled={enCours}
                style={sx("min-height:54px; padding:0 22px; border-radius:var(--r-bouton); font-size:16px; font-weight:700; cursor:pointer;", {
                  background: enCours ? "var(--bordure-claire)" : "var(--vert)",
                  color: enCours ? "var(--desactive-texte)" : "#fff",
                  cursor: enCours ? "wait" : "pointer",
                })}
              >
                {enCours ? "Envoi…" : "Me prévenir"}
              </button>
            </form>

            {ton && (
              <p
                id="retour-inscription"
                role="status"
                style={sx("margin:14px 0 0; padding:12px 15px; border-radius:var(--r-bloc); font-size:14.5px; line-height:1.5;", {
                  background: ton.bg,
                  border: `var(--trait-fin) solid ${ton.bord}`,
                  color: ton.txt,
                })}
              >
                {etat.message}
              </p>
            )}
          </div>

          <p style={s("margin:22px 0 0; font-size:13px; line-height:1.55; color:var(--tertiaire);")}>
            La campagne ne cible qu&apos;un produit à la fois, sur des relevés
            vérifiés, avec des alternatives publiées : l&apos;action ne repose
            pas sur la privation.
          </p>
        </div>
      </main>

      <footer style={s("background:var(--noir); color:rgba(255,255,255,.6);")}>
        <Ruban hauteur="6px" />
        <div style={s("max-width:760px; margin:0 auto; padding:26px 20px; display:flex; gap:14px; align-items:center; justify-content:space-between; flex-wrap:wrap; font-size:13px;")}>
          <span style={s("display:flex; align-items:center; gap:12px; flex-wrap:wrap;")}>
            <Sigle sombre />
            <span>Yombal — plateforme citoyenne de suivi des prix</span>
          </span>
          <span>Sénégal · #30JoursPourLeJustePrix</span>
        </div>
      </footer>
    </div>
  );
}
