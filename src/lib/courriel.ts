/**
 * Le message de confirmation envoyé à qui vient de laisser son adresse.
 *
 * L'envoi passe par l'API REST de Resend plutôt que par son SDK : c'est un seul
 * `POST`, et le projet appelle déjà le CMS de la même façon. Une dépendance de
 * plus n'apporterait rien ici.
 */

import {
  ACTE_2,
  dateCourte,
  ligneRendezVous,
  nomDuJour,
  PROGRAMME,
  SITE,
  VERROUILLAGE,
  type Action,
  type Jour,
  type Ton,
} from "@/lib/programme";

const RESEND = "https://api.resend.com/emails";

/** Au-delà, on abandonne l'envoi — l'inscription, elle, est déjà enregistrée. */
const DELAI_MS = 10_000;

/* Les guillemets et les chevrons sont les seuls caractères capables de casser
   le balisage. Déclaré avant tout le reste parce que le corps du message s'en
   sert dès l'évaluation du module, et qu'un `const` ne remonte pas. */
export const echapper = (texte: string) =>
  texte
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/* Sans mot-dièse : un `#` dans un objet est un marqueur de campagne de masse
   pour les filtres, et le nôtre en portait un. Le verrouillage reste dans le
   corps, à sa place. */
const OBJET = "Découvrez notre plan d'action pour lutter contre la vie chère.";

const TITRE = "Acte 2 : place à l'action !";

/* Ligne d'aperçu, celle que la boîte de réception montre après l'objet. Sans
   elle, les clients y déversent le début du balisage. Elle est masquée dans le
   message lui-même — d'où la double précaution `display:none` + hauteur nulle,
   aucun client ne respectant la même. */
const APERCU =
  "Les quatre actions de l'acte 2 : signalement, thé-réalité, atelier recettes et pétition.";

/* Le drapeau du panier, dans les proportions de la charte, l'étoile verte au
   centre du jaune. Il est décrit en tableau et non en dégradé : Outlook ignore
   `linear-gradient`, et trois cellules colorées donnent le même résultat
   partout.

   L'étoile est le caractère ★ (U+2605), pas une image : Gmail refuse les
   images en data-URI, et une image hébergée resterait un cadre vide tant que
   le destinataire n'a pas autorisé l'affichage — or c'est justement la
   première chose qu'il voit. Un glyphe, lui, s'affiche toujours. */
const RUBAN_H = 12; /* 8 px sur la page ; l'étoile a besoin de la place. */

const RUBAN = [
  { couleur: "#00783a", part: "40%", etoile: false },
  { couleur: "#fdc003", part: "34%", etoile: true },
  { couleur: "#e00810", part: "26%", etoile: false },
];

/* Le message tient en trois temps : on salue, on annonce le plan d'action, on
   appelle à agir. Le plan lui-même vient de `lib/programme`, celui-là même
   qu'affiche la page d'attente — un horaire ne doit pas pouvoir être juste sur
   le site et faux dans la boîte de réception. L'acte en cours passe devant :
   celui qui s'inscrit aujourd'hui doit lire ce qu'on lui demande de faire
   avant de lire ce qui a déjà eu lieu. */
const OUVERTURE = [
  "Hello la Team,",
  "Notre plan d'action contre la vie chère a commencé par informer et sensibiliser les citoyens. Place maintenant à l'acte 2 : agir.",
];

/* Le rappel de l'acte 1 : une ligne, parce qu'il est passé et que ce qui
   compte de lui tient désormais dans le bilan. */
const RAPPEL = ["Pour mémoire, l'acte 1 — la tournée médiatique :"];

const CLOTURE = [
  "Participez aux échanges, signalez les abus et partagez le plan d'action.",
  "Le combat pour le juste prix nous concerne tous ! 30 jours pour informer, dénoncer et agir.",
];

/* Les trois couleurs du drapeau, écrites en dur comme celles du ruban : aucun
   client de messagerie ne lit les variables de la charte. */
const TEINTE: Record<Ton, string> = {
  vert: "#00783a",
  jaune: "#e5ae02" /* le jaune de la charte est illisible sur blanc ; sa
                      déclinaison foncée garde la couleur et le contraste. */,
  rouge: "#e00810",
};

/**
 * Un jour du programme, en un paragraphe : la pastille, le jour, puis ses
 * rendez-vous à la ligne.
 *
 * Le point est le caractère ● et non une image, pour la raison qui vaut déjà
 * pour l'étoile du ruban : une image reste un cadre vide tant que le
 * destinataire n'a pas autorisé l'affichage.
 */
const jourHtml = ({ date, ton, rendezVous }: Jour) =>
  `<span style="color:${TEINTE[ton]};">&#9679;</span> <strong style="color:#0a0a0a;">${echapper(nomDuJour(date))}</strong> <span style="color:#8a8d87;">${echapper(dateCourte(date))}</span><br>` +
  rendezVous
    .map((r) => `&nbsp;&nbsp;${echapper(ligneRendezVous(r))}`)
    .join("<br>");

/**
 * L'adresse complète d'un lien d'action.
 *
 * Le programme en garde deux sortes : un chemin du site (« /signaler »), qui
 * n'a de sens qu'une fois préfixé, et une adresse déjà entière vers un site
 * tiers — la pétition. Un courriel n'a pas de page courante d'où résoudre un
 * chemin : tout doit partir absolu, mais préfixer ce qui l'est déjà donnerait
 * une adresse morte.
 */
const adresse = (href: string) =>
  href.startsWith("http") ? href : `${SITE}${href}`;

/**
 * Une action de l'acte 2, en un paragraphe : le numéro, le titre, puis le
 * détail à la ligne. L'objectif chiffré rejoint le détail plutôt que de
 * prendre une ligne pour lui : une pastille en HTML de messagerie coûte un
 * tableau, pour un gain que le texte porte aussi bien.
 */
const actionHtml = ({ numero, titre, detail, objectif, lien }: Action) => {
  const suite = [
    detail,
    objectif ? `Objectif : ${objectif}.` : null,
    lien ? adresse(lien.href) : null,
  ]
    .filter((bout): bout is string => Boolean(bout))
    .map((bout) => `&nbsp;&nbsp;${echapper(bout)}`)
    .join("<br>");

  return (
    `<strong style="color:#00783a;">${numero}.</strong> <strong style="color:#0a0a0a;">${echapper(titre)}</strong>` +
    (suite ? `<br>${suite}` : "")
  );
};

/** La même action en clair, pour la version texte et rien d'autre. */
const actionTexte = ({ numero, titre, detail, objectif, lien }: Action) =>
  [
    `${numero}. ${titre}`,
    detail ? `   ${detail}` : null,
    objectif ? `   Objectif : ${objectif}.` : null,
    lien ? `   ${adresse(lien.href)}` : null,
  ]
    .filter(Boolean)
    .join("\n");

const CORPS = [
  ...OUVERTURE,
  `<strong style="color:#0a0a0a;">Acte ${ACTE_2.numero} — ${echapper(ACTE_2.titre)} :</strong>`,
  ...ACTE_2.actions.map(actionHtml),
  ...RAPPEL,
  ...PROGRAMME.map(jourHtml),
  ...CLOTURE,
  `<a href="${SITE}" style="color:#00783a; font-weight:bold;">${SITE.replace(/^https:\/\//, "")}</a>`,
  `<strong style="color:#00783a;">${VERROUILLAGE}</strong>`,
];

/** La même chose en clair, pour la version texte et rien d'autre. */
const CORPS_TEXTE = [
  ...OUVERTURE,
  `ACTE ${ACTE_2.numero} — ${ACTE_2.titre.toUpperCase()}`,
  ...ACTE_2.actions.map(actionTexte),
  ...RAPPEL,
  ...PROGRAMME.map(
    ({ date, rendezVous }) =>
      `${nomDuJour(date)} ${dateCourte(date)}\n${rendezVous
        .map((r) => `  - ${ligneRendezVous(r)}`)
        .join("\n")}`,
  ),
  ...CLOTURE,
  SITE,
  VERROUILLAGE,
];

const PIED =
  "Tu reçois ce message parce que ton adresse vient d'être inscrite sur la page" +
  " d'attente de la campagne. Si ce n'était pas toi, réponds à ce message et" +
  " nous la retirerons.";

export const PILE = "Helvetica, Arial, sans-serif";

/**
 * L'enveloppe commune à tous les messages de la campagne : le drapeau, le
 * verrouillage, le titre, le corps, le pied.
 *
 * Elle est partagée avec les envois du backoffice plutôt que recopiée : la
 * charte n'a qu'une définition, et une campagne qui arriverait dans une autre
 * mise en page que la confirmation ferait douter le lecteur de son origine —
 * ce qui est exactement ce qu'un filtre anti-hameçonnage lui apprend à faire.
 */
export function enveloppe({
  objet,
  apercu,
  titre,
  paragraphes,
  pied,
}: {
  objet: string;
  apercu: string;
  titre: string;
  /** Déjà échappés et prêts à poser : l'appelant décide de leur contenu. */
  paragraphes: string[];
  /** Bloc de pied, en HTML : il porte le motif de réception et l'adresse. */
  pied: string;
}) {
  const corps = paragraphes
    .map(
      (p) =>
        `<p style="margin:0 0 16px; font-size:16px; line-height:1.6; color:#3a3d37;">${p}</p>`,
    )
    .join("");

  /* `mso-line-height-rule:exactly` : sans lui, Outlook arrondit l'interligne
     et l'étoile fait grossir la bande d'un ou deux pixels. */
  const bandes = RUBAN.map((b) =>
    b.etoile
      ? `<td width="${b.part}" align="center" valign="middle" style="background:${b.couleur}; height:${RUBAN_H}px; font-family:${PILE}; font-size:11px; line-height:${RUBAN_H}px; mso-line-height-rule:exactly; color:#00783a;">&#9733;</td>`
      : `<td width="${b.part}" style="background:${b.couleur}; height:${RUBAN_H}px; font-size:0; line-height:0;">&nbsp;</td>`,
  ).join("");

  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${echapper(objet)}</title></head>
<body style="margin:0; padding:0; background:#f4f5f4;">
<div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">${echapper(apercu)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f5f4;">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%; max-width:560px; background:#ffffff; border:1px solid #e2e4e1; border-radius:14px; overflow:hidden;">
    <tr><td style="padding:0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${bandes}</tr></table>
    </td></tr>
    <tr><td style="padding:32px 28px;">
      <!-- Le verrouillage garde sa casse chameau : la charte interdit de le
           réécrire, une capitale forcée le défigurerait. -->
      <p style="margin:0 0 20px; font-family:${PILE}; font-size:14px; font-weight:bold; letter-spacing:.01em; color:#00783a;">#30JoursPourLeJustePrix</p>
      <h1 style="margin:0 0 20px; font-family:${PILE}; font-size:26px; font-weight:bold; line-height:1.2; color:#0a0a0a;">${echapper(titre)}</h1>
      <div style="font-family:${PILE};">${corps}</div>
      <p style="margin:24px 0 0; font-family:${PILE}; font-size:16px; line-height:1.6; color:#3a3d37;">À bientôt,<br><strong>L'équipe #30JoursPourLeJustePrix</strong></p>
    </td></tr>
    <tr><td style="padding:20px 28px; border-top:1px solid #eeefed; font-family:${PILE}; font-size:12.5px; line-height:1.5; color:#8a8d87;">
      ${pied}
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;
}

const html = (email: string) =>
  enveloppe({
    objet: OBJET,
    apercu: APERCU,
    titre: TITRE,
    paragraphes: CORPS,
    pied: `${PIED}<br><br>Adresse inscrite : ${echapper(email)}`,
  });

/* La version texte n'est pas une politesse : sans elle, les filtres anti-spam
   pénalisent un message qui n'existe qu'en HTML. */
function texte(email: string) {
  return [
    VERROUILLAGE,
    "",
    TITRE.toUpperCase(),
    "",
    ...CORPS_TEXTE.flatMap((p) => [p, ""]),
    "À bientôt,",
    "L'équipe #30JoursPourLeJustePrix",
    "",
    "—",
    PIED,
    "",
    `Adresse inscrite : ${email}`,
  ].join("\n");
}

/* « Nom <adresse> » ou « adresse » toute nue : on ne garde que l'adresse. */
export const adresseSeule = (expediteur: string) =>
  expediteur.match(/<([^>]+)>/)?.[1]?.trim() ?? expediteur.trim();

/**
 * Envoie la confirmation. Ne lève jamais : l'inscription est déjà enregistrée
 * au CMS quand on arrive ici, et un envoi raté ne doit pas la renier aux yeux
 * du visiteur. L'échec part dans les journaux, où il se rattrape.
 */
export async function confirmerInscription(email: string): Promise<void> {
  const cle = process.env.RESEND_API_KEY;
  const expediteur = process.env.MAIL_EXPEDITEUR;

  if (!cle || !expediteur) {
    console.error(
      `[courriel] configuration incomplète : ${!cle ? "RESEND_API_KEY" : "MAIL_EXPEDITEUR"} absent.`,
    );
    return;
  }

  /* Gmail et Yahoo attendent une voie de désinscription lisible par la machine ;
     son absence pèse dans le classement, même sur un message de confirmation.
     La forme `mailto:` ne demande aucune infrastructure — elle arrive dans la
     boîte de réponse, qu'il faut donc relever. La forme `https:` en un clic
     serait meilleure, mais suppose une route publique capable de retirer
     l'adresse du CMS : tant qu'elle n'existe pas, ne pas annoncer
     `List-Unsubscribe-Post`, qui promettrait un clic sans lendemain. */
  const desinscription = adresseSeule(process.env.MAIL_REPONSE || expediteur);

  try {
    const reponse = await fetch(RESEND, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${cle}`,
      },
      body: JSON.stringify({
        from: expediteur,
        to: [email],
        subject: OBJET,
        html: html(email),
        text: texte(email),
        // Sans adresse de réponse déclarée, c'est l'expéditeur qui la reçoit —
        // le pied de page invite à répondre, il faut que ce soit possible.
        ...(process.env.MAIL_REPONSE
          ? { reply_to: process.env.MAIL_REPONSE }
          : {}),
        headers: {
          "List-Unsubscribe": `<mailto:${desinscription}?subject=Desinscription>`,
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(DELAI_MS),
    });

    if (!reponse.ok) {
      // La clé n'est jamais journalisée, l'adresse non plus : seulement de quoi
      // diagnostiquer. Resend décrit ses refus dans le corps de la réponse.
      const detail = await reponse.text().catch(() => "");
      console.error(
        `[courriel] Resend a répondu ${reponse.status}. ${detail.slice(0, 300)}`,
      );
    }
  } catch (cause) {
    console.error("[courriel] envoi impossible :", cause);
  }
}
