/**
 * Le message de confirmation envoyé à qui vient de laisser son adresse.
 *
 * L'envoi passe par l'API REST de Resend plutôt que par son SDK : c'est un seul
 * `POST`, et le projet appelle déjà le CMS de la même façon. Une dépendance de
 * plus n'apporterait rien ici.
 */

const RESEND = "https://api.resend.com/emails";

/** Au-delà, on abandonne l'envoi — l'inscription, elle, est déjà enregistrée. */
const DELAI_MS = 10_000;

/* Sans mot-dièse : un `#` dans un objet est un marqueur de campagne de masse
   pour les filtres, et le nôtre en portait un. Le verrouillage reste dans le
   corps, à sa place. */
const OBJET = "Ton inscription à la campagne est enregistrée";

/* Ligne d'aperçu, celle que la boîte de réception montre après l'objet. Sans
   elle, les clients y déversent le début du balisage. Elle est masquée dans le
   message lui-même — d'où la double précaution `display:none` + hauteur nulle,
   aucun client ne respectant la même. */
const APERCU =
  "Nous avons bien reçu ton adresse. Le plan d'action suit dès sa publication.";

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

const CORPS = [
  "Merci — ton intérêt pour la campagne est bien arrivé jusqu'à nous.",
  "Tu recevras le plan d'action complet dès sa publication, puis le lien vers la plateforme le jour de son ouverture. Rien d'autre : ton adresse ne sert qu'à cela et n'est transmise à personne.",
  "Pendant trente jours, nous allons signaler, comparer, documenter et agir ensemble pour défendre notre pouvoir d'achat.",
];

const PIED =
  "Tu reçois ce message parce que ton adresse vient d'être inscrite sur la page" +
  " d'attente de la campagne. Si ce n'était pas toi, réponds à ce message et" +
  " nous la retirerons.";

/* Les guillemets et les chevrons sont les seuls caractères capables de casser
   le balisage ; l'adresse est la seule donnée venue du visiteur qui y entre. */
export const echapper = (texte: string) =>
  texte
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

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
    titre: "Ton inscription est enregistrée.",
    paragraphes: CORPS,
    pied: `${PIED}<br><br>Adresse inscrite : ${echapper(email)}`,
  });

/* La version texte n'est pas une politesse : sans elle, les filtres anti-spam
   pénalisent un message qui n'existe qu'en HTML. */
function texte(email: string) {
  return [
    "#30JoursPourLeJustePrix",
    "",
    "TON INSCRIPTION EST ENREGISTRÉE.",
    "",
    ...CORPS.flatMap((p) => [p, ""]),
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
