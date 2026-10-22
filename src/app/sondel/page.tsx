import type { Metadata } from "next";
import {
  EnTeteVeille,
  Legende,
  TitreParticipation,
} from "@/components/sondel/participer";
import { Verrouillage } from "@/components/poc/logo";
import { LiensLegaux } from "@/components/legal/liens";
import { Reseaux } from "@/components/contact/reseaux";
import { s } from "@/lib/poc/style";
import { enToutesLettres } from "@/lib/bilan";
import { DATE_DECLARATION } from "@/lib/memorandum";
import {
  DATE_VEILLE,
  DEBUT_VEILLE,
  ETAPES,
  FIN_VEILLE,
  VEILLE,
  etatVeille,
} from "@/lib/sondel";

/**
 * L'adresse de la veille citoyenne.
 *
 * L'affiche va circuler en story et dans les groupes ; elle a besoin d'un
 * endroit où atterrir — qu'on met en bio, qu'on cite en légende, et qui répond
 * encore quand l'image, elle, a disparu du fil. C'est la raison d'être de
 * cette page, et c'est aussi celle de `/bilan` : ce qui compte pour la
 * campagne se pose à une adresse stable, pas dans un partage.
 *
 * Elle est noire là où le reste du site est blanc. Ce n'est pas un écart de
 * charte mais son application : la veille se tient dans le noir, à la bougie,
 * et la page dit la même chose que l'affiche avant même d'être lue.
 */

export const metadata: Metadata = {
  title: "Le retour de Sondel — veille du juste prix | #30JoursPourLeJustePrix",
  description:
    "Dimanche 13 septembre 2026, de 20h à 20h05 : éteignez vos lumières, allumez une bougie, filmez et postez. Une veille citoyenne pour dénoncer la cherté de l'électricité.",
};

/* L'état de la veille dépend de l'heure qu'il est : figé au build, il
   annoncerait encore un décompte le lendemain. La page est donc rendue à
   chaque requête, comme l'accueil. */
export const dynamic = "force-dynamic";

const AFFICHE = "/assets/images/sondel.jpeg";

const TITRE_POLICE = "font-family:var(--font-titre),var(--font-corps),sans-serif;";

const NUIT = "#0a0a0a";

/* Sur fond noir, le blanc pur porte les titres et l'accent jaune les repères ;
   le corps de texte descend d'un cran pour que la hiérarchie tienne. */
const CORPS = "color:rgba(255,255,255,.76);";

const SECTION = "width:100%; max-width:760px; margin:0 auto; padding:0 20px;";

/** Le titre d'un bloc, sous le filet jaune qui remplace ici le filet noir. */
function Rubrique({ children }: { children: React.ReactNode }) {
  return (
    <h2 style={s("margin:0 0 18px; padding-bottom:10px; border-bottom:var(--trait) solid var(--jaune); " + TITRE_POLICE + " font-size:11.5px; font-weight:800; letter-spacing:.14em; text-transform:uppercase; color:#fff;")}>
      {children}
    </h2>
  );
}

export default function PageSondel() {
  const etatInitial = etatVeille(Date.now());

  return (
    <div
      className="charte"
      style={s("min-height:100vh; display:flex; flex-direction:column; background:" + NUIT + "; color:#fff; font-family:var(--font-corps),Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased;")}
    >
      <div style={s("height:10px; background:var(--ruban);")} />

      <header style={s("border-bottom:1px solid rgba(255,255,255,.12);")}>
        <div style={s("width:100%; max-width:760px; margin:0 auto; padding:16px 20px; display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap;")}>
          <a href="/" style={s("display:block; text-decoration:none;")}>
            {/* `sombre` : sur le noir, le verrouillage passe en blanc intégral.
                Sans lui, « PourLe » — écrit en noir dans la charte — disparaît
                purement et simplement du mot d'ordre. */}
            <Verrouillage taille="clamp(19px,4.4vw,24px)" trait="1.8px" sombre />
          </a>
          <div style={s("display:flex; align-items:center; gap:16px;")}>
            <a
              href="/signaler"
              style={s("font-size:13.5px; font-weight:600; color:var(--jaune); text-decoration:none;")}
            >
              Signaler un abus
            </a>
            <a
              href="/"
              style={s("font-size:13.5px; font-weight:600; color:rgba(255,255,255,.6); text-decoration:none;")}
            >
              ← Accueil
            </a>
          </div>
        </div>
      </header>

      <main style={s("padding:36px 0 56px; display:flex; flex-direction:column; gap:44px;")}>
        {/* La veille est passée, la campagne a rendu ses conclusions : qui
            arrive ici par l'affiche doit d'abord trouver où elle a mené. */}
        <section style={s(SECTION)}>
          <a
            href="/memorandum"
            style={s("display:flex; align-items:center; justify-content:space-between; gap:14px 20px; flex-wrap:wrap; padding:18px 20px; border:var(--trait) solid var(--jaune); border-radius:var(--r-carte); background:rgba(253,192,3,.08); text-decoration:none; color:#fff;")}
          >
            <span style={s("display:flex; flex-direction:column; gap:5px; min-width:0; flex:1 1 320px;")}>
              <span style={s(TITRE_POLICE + " font-size:11px; font-weight:800; letter-spacing:.14em; text-transform:uppercase; color:var(--jaune);")}>
                Nouveau · {enToutesLettres(DATE_DECLARATION)}
              </span>
              <span style={s(TITRE_POLICE + " font-size:clamp(17px,3.4vw,21px); font-weight:800; letter-spacing:-.02em; line-height:1.2; color:#fff; text-wrap:balance;")}>
                Le mémorandum remis aux autorités
              </span>
              <span style={s("font-size:14px; line-height:1.55; " + CORPS + " text-wrap:pretty;")}>
                Le bilan des 30 jours et nos recommandations contre la vie
                chère, dont la transparence sur les tarifs de l&apos;électricité
                et la saisine de la CRSE sur les compteurs Woyofal.
              </span>
            </span>
            <span style={s("display:inline-flex; align-items:center; min-height:40px; padding:0 16px; border-radius:var(--r-bouton); background:var(--jaune); color:var(--noir); " + TITRE_POLICE + " font-size:13.5px; font-weight:800; white-space:nowrap;")}>
              Lire le mémorandum →
            </span>
          </a>
        </section>

        {/* ------------------------------------------------------------------
            L'appel
            ------------------------------------------------------------------ */}
        <section style={s(SECTION + " display:flex; flex-direction:column; align-items:center; gap:20px; text-align:center;")}>
          <span style={s(TITRE_POLICE + " font-size:11px; font-weight:800; letter-spacing:.22em; text-transform:uppercase; color:rgba(255,255,255,.55);")}>
            30 jours pour le juste prix · un combat citoyen
          </span>

          <h1 style={s("margin:0; " + TITRE_POLICE + " font-size:clamp(34px,8vw,62px); font-weight:800; letter-spacing:-.04em; line-height:.98; color:#fff; text-transform:uppercase; text-wrap:balance;")}>
            Le retour de{" "}
            {/* Le nom propre prend le vert, comme sur l'affiche : c'est le mot
                qu'on retient et qu'on cherche du regard. */}
            <span style={s("color:var(--vert);")}>Sondel</span>
          </h1>

          <p style={s("margin:0; " + TITRE_POLICE + " font-size:clamp(13px,2.6vw,17px); font-weight:700; letter-spacing:.3em; text-transform:uppercase; color:#fff;")}>
            {VEILLE.sousTitre}
          </p>

          <p style={s("margin:0; max-width:520px; font-size:clamp(16px,2.4vw,19px); line-height:1.55; " + CORPS + " text-wrap:pretty;")}>
            {VEILLE.chapeau}
          </p>

          {/* Les trois repères de l'affiche : quand, quoi, où poster. */}
          <div style={s("display:flex; gap:14px 28px; flex-wrap:wrap; justify-content:center; padding:16px 0; border-top:1px solid rgba(255,255,255,.14); border-bottom:1px solid rgba(255,255,255,.14); width:100%;")}>
            {[
              { cle: "quand", haut: DATE_VEILLE, bas: VEILLE.creneau },
              { cle: "quoi", haut: "Challenge vidéo", bas: "chez vous" },
              { cle: "ou", haut: "Postez", bas: "avec le hashtag" },
            ].map(({ cle, haut, bas }) => (
              <div key={cle} style={s("min-width:150px;")}>
                <div style={s(TITRE_POLICE + " font-size:14.5px; font-weight:800; letter-spacing:-.01em; color:var(--jaune);")}>
                  {haut}
                </div>
                <div style={s("margin-top:3px; font-size:13.5px; " + CORPS)}>
                  {bas}
                </div>
              </div>
            ))}
          </div>

          <EnTeteVeille etatInitial={etatInitial} />
        </section>

        {/* ------------------------------------------------------------------
            Comment participer
            ------------------------------------------------------------------ */}
        <section style={s(SECTION)}>
          <TitreParticipation etatInitial={etatInitial} />

          <Rubrique>Comment participer ?</Rubrique>

          <ol style={s("margin:0; padding:0; list-style:none; display:flex; flex-direction:column; gap:16px;")}>
            {ETAPES.map(({ numero, consigne, precision }) => (
              <li
                key={numero}
                style={s("display:flex; align-items:flex-start; gap:15px; padding-bottom:16px; border-bottom:1px solid rgba(255,255,255,.1);")}
              >
                <span
                  aria-hidden="true"
                  style={s("flex:0 0 auto; width:34px; height:34px; border-radius:999px; display:inline-flex; align-items:center; justify-content:center; background:var(--vert); color:#fff; " + TITRE_POLICE + " font-size:16px; font-weight:800;")}
                >
                  {numero}
                </span>
                <span style={s("flex:1; font-size:16px; line-height:1.55; color:#fff; text-wrap:pretty;")}>
                  <strong style={s("font-weight:700;")}>{consigne}</strong>
                  {precision ? <span style={s(CORPS)}> {precision}</span> : null}
                </span>
              </li>
            ))}
          </ol>

          <div style={s("margin-top:24px;")}>
            <Rubrique>Les hashtags à reprendre</Rubrique>
            <Legende />
            <p style={s("margin:14px 0 0; font-size:13.5px; line-height:1.6; color:rgba(255,255,255,.55); text-wrap:pretty;")}>
              Recopie-les tels quels : c&apos;est par eux qu&apos;on retrouve
              les vidéos et qu&apos;on les compte. Un hashtag mal orthographié
              est une participation qui disparaît du fil.
            </p>
          </div>
        </section>

        {/* ------------------------------------------------------------------
            Ce que la veille dénonce
            ------------------------------------------------------------------ */}
        <section style={s(SECTION)}>
          <blockquote style={s("margin:0; padding:24px 26px; border-left:var(--trait) solid var(--vert); background:rgba(255,255,255,.04); border-radius:0 var(--r-carte) var(--r-carte) 0;")}>
            <p style={s("margin:0; " + TITRE_POLICE + " font-size:clamp(18px,3.4vw,24px); font-weight:800; letter-spacing:-.02em; line-height:1.3; color:#fff; text-wrap:pretty;")}>
              « {VEILLE.citation} »
            </p>
          </blockquote>

          {/* Le pont vers le signalement : la veille dure cinq minutes, le
              signalement reste. L'électricité est déjà le deuxième motif
              déposé sur la plateforme — le dire ici, c'est transformer une
              vidéo en dossier. */}
          <div style={s("margin-top:20px; padding:22px 24px; border:1px solid rgba(255,255,255,.16); border-radius:var(--r-carte);")}>
            <h2 style={s("margin:0 0 8px; " + TITRE_POLICE + " font-size:18px; font-weight:800; letter-spacing:-.02em; color:#fff; text-wrap:pretty;")}>
              Après la bougie, le signalement
            </h2>
            <p style={s("margin:0 0 16px; font-size:15px; line-height:1.6; " + CORPS + " text-wrap:pretty;")}>
              L&apos;eau et l&apos;électricité sont déjà le deuxième motif de
              signalement sur la plateforme, avec 18 % des dossiers reçus. Cinq
              minutes dans le noir se voient un soir ; un signalement documenté
              se transmet aux autorités compétentes et compte encore des mois
              plus tard.
            </p>
            <div style={s("display:flex; gap:12px; flex-wrap:wrap;")}>
              <a
                href="/signaler"
                style={s("display:inline-flex; align-items:center; min-height:48px; padding:0 20px; border-radius:var(--r-bouton); background:var(--vert); color:#fff; " + TITRE_POLICE + " font-size:15px; font-weight:800; text-decoration:none;")}
              >
                Signaler ma facture d&apos;électricité →
              </a>
              <a
                href="/bilan"
                style={s("display:inline-flex; align-items:center; min-height:48px; padding:0 20px; border-radius:var(--r-bouton); border:1px solid rgba(255,255,255,.28); color:#fff; font-size:15px; font-weight:700; text-decoration:none;")}
              >
                Voir le bilan de la campagne
              </a>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------
            L'affiche
            ------------------------------------------------------------------ */}
        <section style={s(SECTION)}>
          <Rubrique>L&apos;affiche à partager</Rubrique>
          <p style={s("margin:0 0 16px; font-size:14px; line-height:1.6; color:rgba(255,255,255,.6); text-wrap:pretty;")}>
            Mets-la en story, dans tes groupes, et cite cette adresse en
            légende — l&apos;image passe, l&apos;adresse reste.{" "}
            <a href={AFFICHE} target="_blank" rel="noopener noreferrer" style={s("color:var(--jaune); font-weight:700;")}>
              Ouvrir en grand
            </a>
          </p>

          <a
            href={AFFICHE}
            target="_blank"
            rel="noopener noreferrer"
            style={s("display:block; border:1px solid rgba(255,255,255,.16); border-radius:var(--r-carte); overflow:hidden;")}
          >
            {/* Balise simple plutôt que le composant image de Next : le visuel
                n'est affiché qu'une fois, en bas de page, et n'a rien à
                demander au serveur. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={AFFICHE}
              alt={`Affiche : ${VEILLE.nom}, ${VEILLE.sousTitre.toLowerCase()} — ${DATE_VEILLE} ${VEILLE.creneau}. Éteignez vos lumières, allumez une bougie, filmez et postez.`}
              width={1065}
              height={1280}
              loading="lazy"
              decoding="async"
              style={s("display:block; width:100%; height:auto;")}
            />
          </a>
        </section>

        {/* ------------------------------------------------------------------
            Nous suivre
            ------------------------------------------------------------------ */}
        <section style={s(SECTION + " display:flex; flex-direction:column; align-items:center; gap:14px; text-align:center;")}>
          <span style={s(TITRE_POLICE + " font-size:12px; font-weight:800; letter-spacing:.14em; text-transform:uppercase; color:rgba(255,255,255,.55);")}>
            Identifiez-nous dans vos vidéos
          </span>
          {/* Les boutons de comptes sont posés tels quels : blancs et cernés,
              ils se détachent du noir sans qu'on ait à les redessiner — et un
              filtre d'inversion fausserait les couleurs de marque des quatre
              glyphes, qui sont précisément ce à quoi on les reconnaît. */}
          <div style={s("width:100%;")}>
            <Reseaux />
          </div>

          <p style={s("margin:14px 0 0; " + TITRE_POLICE + " font-size:12px; font-weight:800; letter-spacing:.14em; text-transform:uppercase; color:var(--jaune); text-wrap:balance;")}>
            {VEILLE.motDOrdre}
          </p>
          <p style={s("margin:0; font-size:12.5px; letter-spacing:.06em; text-transform:uppercase; color:rgba(255,255,255,.45); text-wrap:balance;")}>
            {VEILLE.signature}
          </p>
        </section>
      </main>

      <footer style={s("margin-top:auto; border-top:1px solid rgba(255,255,255,.12); padding:20px; display:flex; gap:14px; justify-content:center; flex-wrap:wrap; font-size:13px; color:rgba(255,255,255,.5); text-align:center;")}>
        <span>Yombalco · 30JPLJP · une campagne citoyenne</span>
        <span aria-hidden="true">·</span>
        <span>Sénégal — plateforme citoyenne de suivi des prix</span>
        <span aria-hidden="true">·</span>
        <LiensLegaux />
      </footer>

      {/* Les deux instants de la veille, lisibles par les machines : un moteur
          de recherche ou un aperçu de partage y trouve la date sans avoir à
          deviner ce que « dimanche » veut dire. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Event",
            name: `${VEILLE.nom} — ${VEILLE.sousTitre}`,
            description: VEILLE.chapeau,
            startDate: DEBUT_VEILLE,
            endDate: FIN_VEILLE,
            eventAttendanceMode:
              "https://schema.org/OnlineEventAttendanceMode",
            eventStatus: "https://schema.org/EventScheduled",
            location: {
              "@type": "VirtualLocation",
              url: "https://yombal.co/sondel",
            },
            organizer: {
              "@type": "Organization",
              name: "#30JoursPourLeJustePrix",
              url: "https://yombal.co",
            },
          }),
        }}
      />
    </div>
  );
}
