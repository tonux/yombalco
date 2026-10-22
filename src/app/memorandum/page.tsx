import type { Metadata } from "next";
import { Verrouillage } from "@/components/poc/logo";
import { LiensLegaux } from "@/components/legal/liens";
import { NousContacter } from "@/components/contact/nous-contacter";
import { s } from "@/lib/poc/style";
import { enToutesLettres } from "@/lib/bilan";
import {
  CHIFFRES,
  DATE_DECLARATION,
  DATE_MEMORANDUM,
  DEMANDES,
  DESTINATAIRES,
  DOCUMENTS,
  RECOMMANDATIONS,
  SIGNATAIRES,
  SUITE,
} from "@/lib/memorandum";

/**
 * Le mémorandum de fin de campagne, et la déclaration qui l'a présenté.
 *
 * Les trente jours se terminent sur un document adressé aux autorités. Cette
 * page lui donne une adresse qu'un journaliste peut citer et qu'un citoyen
 * peut ouvrir sur son téléphone : ce que la campagne demande se lit ici en
 * une minute, et les PDF signés se téléchargent en tête, pour qui veut la
 * pièce elle-même.
 */

export const metadata: Metadata = {
  title: "Mémorandum — #30JoursPourLeJustePrix",
  description:
    "30 jours pour le juste prix : les citoyens ont parlé, aux autorités d'agir. Le mémorandum adressé aux autorités, ses recommandations et la déclaration de presse du 22 octobre 2026.",
};

const TITRE_POLICE = "font-family:var(--font-titre),var(--font-corps),sans-serif;";

const SOMMAIRE = [
  { href: "#constat", texte: "Le constat" },
  { href: "#demandes", texte: "Nos demandes" },
  { href: "#suite", texte: "La suite" },
];

/** Le titre d'une partie, avec sa pastille. */
function Partie({
  id,
  rang,
  titre,
  chapeau,
}: {
  id: string;
  rang: string;
  titre: string;
  chapeau?: string;
}) {
  return (
    <div style={s("margin-bottom:18px;")}>
      <span style={s("display:inline-flex; align-items:center; gap:9px; border-radius:999px; padding:6px 13px; " + TITRE_POLICE + " font-size:11px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; background:var(--vert-tres-clair); border:1px solid var(--vert-bordure); color:var(--vert-fonce);")}>
        {rang}
      </span>
      <h2
        id={id}
        style={s("margin:12px 0 8px; scroll-margin-top:16px; " + TITRE_POLICE + " font-size:clamp(22px,4.4vw,30px); font-weight:800; letter-spacing:-.03em; line-height:1.12; color:var(--noir); text-wrap:pretty;")}
      >
        {titre}
      </h2>
      {chapeau && (
        <p style={s("margin:0; font-size:15.5px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
          {chapeau}
        </p>
      )}
    </div>
  );
}

const CARTE = "background:var(--carte); border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte);";

export default function PageMemorandum() {
  return (
    <div
      className="charte"
      style={s("min-height:100vh; display:flex; flex-direction:column; background:var(--fond); color:var(--texte); font-family:var(--font-corps),Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased;")}
    >
      <div style={s("height:10px; background:var(--ruban);")} />

      <header style={s("background:var(--carte); border-bottom:1px solid var(--bordure);")}>
        <div style={s("width:100%; max-width:860px; margin:0 auto; padding:16px 20px; display:flex; align-items:center; justify-content:space-between; gap:12px 16px; flex-wrap:wrap;")}>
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

      <main style={s("width:100%; max-width:860px; margin:0 auto; padding:28px 20px 48px;")}>
        <div style={s("margin-bottom:28px;")}>
          <span style={s("display:inline-flex; align-items:center; gap:9px; border:var(--trait) solid var(--noir); border-radius:999px; padding:8px 15px; " + TITRE_POLICE + " font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; background:var(--jaune); color:var(--noir);")}>
            <span aria-hidden="true" style={s("width:8px; height:8px; border-radius:999px; background:var(--vert); display:block;")} />
            Mémorandum · fin de campagne
          </span>

          <h1 style={s("margin:16px 0 12px; " + TITRE_POLICE + " font-size:clamp(28px,6vw,42px); font-weight:800; letter-spacing:-.035em; line-height:1.08; color:var(--noir); text-wrap:balance;")}>
            Les citoyens ont parlé, aux autorités d&apos;agir
          </h1>

          <p style={s("margin:0 0 10px; font-size:16px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
            Au terme de #30JoursPourLeJustePrix, le collectif remet aux plus
            hautes autorités le bilan de la mobilisation et ses
            recommandations contre la vie chère. Les annonces ont été faites ;
            il reste à les traduire en actes vérifiables.
          </p>

          <p style={s("margin:0; font-size:13px; line-height:1.6; color:var(--tertiaire);")}>
            Mémorandum signé à Dakar le {enToutesLettres(DATE_MEMORANDUM)} ·
            présenté à la presse le {enToutesLettres(DATE_DECLARATION)}.
          </p>

          {/* Les pièces d'abord : le journaliste qui arrive ici cherche le
              document à joindre, pas un résumé. */}
          <div style={s("margin-top:18px; display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:12px;")}>
            {DOCUMENTS.map((doc) => (
              <a
                key={doc.href}
                href={doc.href}
                target="_blank"
                rel="noopener noreferrer"
                style={s(CARTE + " display:flex; align-items:center; gap:14px; padding:16px 18px; text-decoration:none; color:inherit;")}
              >
                <span aria-hidden="true" style={s("flex:none; width:42px; height:50px; border:var(--trait) solid var(--noir); border-radius:var(--r-pastille); background:var(--rouge-clair); display:flex; align-items:flex-end; justify-content:center; padding-bottom:6px; " + TITRE_POLICE + " font-size:10px; font-weight:800; color:var(--rouge-fonce);")}>
                  PDF
                </span>
                <span style={s("display:flex; flex-direction:column; gap:3px; min-width:0;")}>
                  <span style={s(TITRE_POLICE + " font-size:15.5px; font-weight:800; color:var(--noir);")}>
                    {doc.titre}
                  </span>
                  <span style={s("font-size:12.5px; line-height:1.45; color:var(--texte-3);")}>
                    {doc.detail}
                  </span>
                  <span style={s("font-size:12.5px; font-weight:700; color:var(--vert);")}>
                    Télécharger · {doc.poids}
                  </span>
                </span>
              </a>
            ))}
          </div>

          <nav aria-label="Sommaire du mémorandum" style={s("margin-top:16px; display:flex; gap:10px; flex-wrap:wrap;")}>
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
            Le constat
            ------------------------------------------------------------------ */}
        <Partie
          id="constat"
          rang="1 · le constat"
          titre="Des annonces, mais peu d'effets"
          chapeau="Pendant la campagne, le gouvernement a annoncé le gel temporaire des loyers, l'importation de produits maraîchers, un observatoire de la vie chère et la baisse du tarif du BRT pour les plus vulnérables. Nous en prenons acte."
        />

        <section style={s("background:var(--vert-fonce); color:#fff; border-radius:var(--r-carte); padding:20px 22px;")}>
          <p style={s("margin:0 0 6px; " + TITRE_POLICE + " font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--jaune);")}>
            Constat principal
          </p>
          <p style={s("margin:0; font-size:16px; line-height:1.6; text-wrap:pretty;")}>
            À ce jour, <strong>seule l&apos;importation temporaire de carottes est effective</strong>.
            Le gel des loyers attend toujours son arrêté. L&apos;observatoire
            n&apos;est pas encore en place. Les Sénégalais ne vivent pas
            d&apos;annonces : ils attendent des actes.
          </p>
          <a href="/annonces" style={s("display:inline-block; margin-top:12px; font-size:13.5px; font-weight:700; color:#fff; text-decoration:underline;")}>
            Suivre chaque annonce mesure par mesure →
          </a>
        </section>

        <p style={s("margin:14px 0 0; font-size:14.5px; line-height:1.65; color:var(--texte-2); text-wrap:pretty;")}>
          Le collectif a également saisi la <strong>CRSE</strong> sur le coût
          de l&apos;électricité, en particulier pour les ménages équipés de
          compteurs prépayés Woyofal.
        </p>

        <h3 style={s("margin:26px 0 12px; " + TITRE_POLICE + " font-size:17px; font-weight:800; letter-spacing:-.015em; color:var(--noir);")}>
          Ce que la mobilisation a porté
        </h3>
        <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:10px;")}>
          {CHIFFRES.map(({ valeur, libelle }) => (
            <div key={libelle} style={s(CARTE + " padding:14px 16px;")}>
              <div style={s(TITRE_POLICE + " font-size:26px; font-weight:800; letter-spacing:-.03em; color:var(--vert-fonce);")}>
                {valeur}
              </div>
              <div style={s("margin-top:2px; font-size:13px; line-height:1.45; color:var(--texte-3);")}>
                {libelle}
              </div>
            </div>
          ))}
        </div>
        <p style={s("margin:10px 0 0; font-size:13px; line-height:1.6; color:var(--tertiaire);")}>
          Le détail des chiffres et des comptes (324 500 FCFA collectés et
          dépensés, solde nul) est sur{" "}
          <a href="/bilan" style={s("color:var(--vert); font-weight:700;")}>
            la page du bilan
          </a>
          .
        </p>

        {/* ------------------------------------------------------------------
            Les demandes
            ------------------------------------------------------------------ */}
        <div style={s("margin-top:40px; padding-top:32px; border-top:var(--trait) solid var(--noir);")}>
          <Partie
            id="demandes"
            rang="2 · nos demandes"
            titre="Ce que nous demandons aux autorités"
            chapeau={`Le mémorandum formule ${RECOMMANDATIONS.length} recommandations, adressées à la Présidence, à la Primature, aux ministères concernés, à l'Assemblée nationale, au CONAREL et à la CRSE.`}
          />

          <ol style={s(CARTE + " margin:0; padding:6px 22px; list-style:none;")}>
            {RECOMMANDATIONS.map(({ titre, detail }, i) => (
              <li
                key={titre}
                style={s("display:flex; gap:14px; padding:14px 0; " + (i > 0 ? "border-top:1px solid var(--bordure-claire);" : ""))}
              >
                <span aria-hidden="true" style={s("flex:none; width:28px; height:28px; border-radius:999px; display:flex; align-items:center; justify-content:center; " + TITRE_POLICE + " font-size:13px; font-weight:800; " + ["background:var(--vert); color:#fff;", "background:var(--jaune); color:var(--noir);", "background:var(--rouge); color:#fff;"][i % 3])}>
                  {i + 1}
                </span>
                <p style={s("margin:3px 0 0; font-size:14.5px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
                  <strong style={s("color:var(--vert-fonce);")}>{titre}</strong>
                  {detail.startsWith(",") ? "" : " "}
                  {detail}
                </p>
              </li>
            ))}
          </ol>

          <h3 style={s("margin:26px 0 12px; " + TITRE_POLICE + " font-size:17px; font-weight:800; letter-spacing:-.015em; color:var(--noir);")}>
            Nous sollicitons
          </h3>
          <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:10px;")}>
            {DEMANDES.map((demande) => (
              <div key={demande} style={s("background:var(--carte); border:var(--trait-fin) solid var(--bordure); border-left:4px solid var(--jaune); border-radius:var(--r-bloc); padding:14px 16px; font-size:14px; font-weight:700; line-height:1.5; color:var(--texte);")}>
                {demande}
              </div>
            ))}
          </div>
          <p style={s("margin:12px 0 0; font-size:13.5px; line-height:1.6; color:var(--tertiaire); text-wrap:pretty;")}>
            Destinataires : {DESTINATAIRES.join(" · ")}.
          </p>
        </div>

        {/* ------------------------------------------------------------------
            La suite
            ------------------------------------------------------------------ */}
        <div style={s("margin-top:40px; padding-top:32px; border-top:var(--trait) solid var(--noir);")}>
          <Partie
            id="suite"
            rang="3 · nous continuons"
            titre="Les 30 jours sont terminés, le combat continue"
          />

          <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:12px;")}>
            {SUITE.map(({ titre, texte }) => (
              <section key={titre} style={s(CARTE + " padding:18px 20px;")}>
                <h3 style={s("margin:0 0 6px; " + TITRE_POLICE + " font-size:16px; font-weight:800; letter-spacing:-.015em; color:var(--noir);")}>
                  {titre}
                </h3>
                <p style={s("margin:0; font-size:14px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
                  {texte}
                </p>
              </section>
            ))}
          </div>

          <section style={s(CARTE + " margin-top:22px; padding:20px 22px;")}>
            <h3 style={s("margin:0 0 14px; " + TITRE_POLICE + " font-size:17px; font-weight:800; letter-spacing:-.015em; color:var(--noir);")}>
              Signataires du mémorandum
            </h3>
            <ul style={s("margin:0; padding:0; list-style:none; display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:12px;")}>
              {SIGNATAIRES.map(({ nom, qualite }) => (
                <li key={nom} style={s("border-top:var(--trait) solid var(--noir); padding-top:8px;")}>
                  <div style={s("font-size:14.5px; font-weight:700; color:var(--texte);")}>{nom}</div>
                  {qualite && <div style={s("font-size:13px; color:var(--tertiaire);")}>{qualite}</div>}
                </li>
              ))}
            </ul>
          </section>

          <div style={s("margin-top:28px; text-align:center;")}>
            <p style={s("margin:0 0 6px; " + TITRE_POLICE + " font-size:clamp(24px,5vw,32px); font-weight:800; letter-spacing:-.03em;")}>
              <span style={s("color:var(--vert-fonce);")}>Juste prix,</span>{" "}
              <span style={s("color:var(--rouge);")}>mon combat !</span>
            </p>
            <p style={s("margin:0 0 16px; font-size:14.5px; line-height:1.6; color:var(--texte-2);")}>
              Continue à signaler les abus : ensemble, nous ferons respecter le juste prix.
            </p>
            <a
              href="/signaler"
              style={s("display:inline-flex; align-items:center; min-height:46px; padding:0 22px; border:var(--trait) solid var(--noir); border-radius:var(--r-bouton); background:var(--vert); color:#fff; font-size:15px; font-weight:700; text-decoration:none;")}
            >
              Signaler un abus
            </a>
          </div>
        </div>

        <div style={s("margin-top:32px;")}>
          <NousContacter chapeau="Une demande d'entretien, une question sur le mémorandum ou un document à nous transmettre." />
        </div>
      </main>

      <footer style={s("margin-top:auto; border-top:1px solid var(--bordure); background:var(--carte); padding:20px; display:flex; gap:8px 14px; justify-content:center; flex-wrap:wrap; font-size:13px; color:var(--tertiaire); text-align:center;")}>
        <span>Citoyens engagés pour le juste prix · une campagne citoyenne</span>
        <span style={s("color:var(--desactive-fond);")}>·</span>
        <span>Informer · Dénoncer · Agir</span>
        <span style={s("color:var(--desactive-fond);")}>·</span>
        <LiensLegaux />
      </footer>
    </div>
  );
}
