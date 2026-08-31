/**
 * L'envoi d'une campagne à la liste de diffusion.
 *
 * Trois mille messages ne partent pas en une requête : l'hébergement coupe une
 * fonction serveur bien avant, et Resend ne prend que cent messages par appel.
 * L'envoi est donc découpé en tranches, chacune close par un marquage en base.
 * C'est ce marquage qui rend l'opération reprenable : si l'onglet se ferme, si
 * le réseau tombe, si Resend refuse au milieu, les adresses déjà servies sont
 * sorties de la file et la reprise repart exactement où l'on s'était arrêté.
 * Personne ne reçoit deux fois.
 */
import { trier } from "@/lib/adresse";
import { adresseSeule, echapper, enveloppe } from "@/lib/courriel";

const RESEND_LOT = "https://api.resend.com/emails/batch";

/** Le maximum que l'API accepte en un appel. */
export const TAILLE_TRANCHE = 100;

const DELAI_MS = 30_000;

export type Message = { objet: string; titre: string; corps: string };

/**
 * Le pied de campagne. Il ne dit pas la même chose que celui de la
 * confirmation : le lecteur reçoit ici un message qu'il n'a pas déclenché, il
 * faut donc lui rappeler d'où vient son adresse et comment en sortir. C'est
 * aussi ce que les règles d'expéditeur de Gmail et de Yahoo exigent.
 */
function pied(email: string, desinscription: string) {
  const objet = encodeURIComponent("Desinscription");
  return (
    "Tu reçois ce message parce que ton adresse est inscrite à la liste de la" +
    " campagne #30JoursPourLeJustePrix." +
    ` <a href="mailto:${echapper(desinscription)}?subject=${objet}" style="color:#8a8d87;">Me désinscrire</a>.` +
    `<br><br>Adresse inscrite : ${echapper(email)}`
  );
}

/**
 * Le corps saisi dans le backoffice, découpé en paragraphes.
 *
 * Le texte est échappé avant d'entrer dans le balisage. C'est du HTML rédigé
 * par l'administrateur, pas par un visiteur, mais une apostrophe typographique
 * ou un « < » posé par mégarde casserait le message pour tout le monde — et un
 * gabarit qui n'échappe jamais finit par recevoir, un jour, une valeur qui ne
 * vient plus de l'administrateur.
 */
const paragraphes = (corps: string) =>
  corps
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => echapper(p).replace(/\n/g, "<br>"));

/** La version texte, que les filtres anti-spam réclament autant que le lecteur. */
function texte(message: Message, email: string, desinscription: string) {
  return [
    "#30JoursPourLeJustePrix",
    "",
    message.titre.toUpperCase(),
    "",
    message.corps.trim(),
    "",
    "À bientôt,",
    "L'équipe #30JoursPourLeJustePrix",
    "",
    "—",
    "Tu reçois ce message parce que ton adresse est inscrite à la liste de la campagne.",
    `Pour te désinscrire, réponds à ${desinscription} avec pour objet « Desinscription ».`,
    "",
    `Adresse inscrite : ${email}`,
  ].join("\n");
}

export type ResultatTranche = {
  envoyes: number;
  /** Adresses écartées avant l'appel : elles n'ont rien reçu et ne recevront rien. */
  ecartees: string[];
  erreur: string | null;
};

/**
 * Envoie une tranche. Chaque destinataire reçoit son propre message : le lot de
 * Resend n'est pas une copie carbone, il n'expose aucune adresse aux autres.
 *
 * Les adresses sont triées avant l'appel, et c'est la seule protection qui
 * vaille : Resend valide le lot entier avant d'expédier quoi que ce soit, donc
 * une seule adresse malformée fait répondre 422 pour les cent messages. Le tri
 * est refait ici même si l'appelant l'a déjà fait — c'est la dernière porte
 * avant l'API, elle doit tenir toute seule.
 */
export async function envoyerTranche(
  destinataires: string[],
  message: Message,
): Promise<ResultatTranche> {
  const cle = process.env.RESEND_API_KEY;
  const expediteur = process.env.MAIL_EXPEDITEUR;
  if (!cle || !expediteur) {
    return {
      envoyes: 0,
      ecartees: [],
      erreur: `Configuration incomplète : ${!cle ? "RESEND_API_KEY" : "MAIL_EXPEDITEUR"} absent.`,
    };
  }

  const { valides, ecartees } = trier(destinataires);

  /* Un lot vide est lui aussi refusé par l'API : quand toute la tranche est
     écartée, il n'y a rien à demander. L'appelant reçoit la liste et fait
     avancer sa file. */
  if (!valides.length) {
    return {
      envoyes: 0,
      ecartees,
      erreur: destinataires.length
        ? "Aucune adresse valide dans cette tranche."
        : null,
    };
  }

  const desinscription = adresseSeule(process.env.MAIL_REPONSE || expediteur);
  const blocs = paragraphes(message.corps);

  const lot = valides.map((email) => ({
    from: expediteur,
    to: [email],
    subject: message.objet,
    html: enveloppe({
      objet: message.objet,
      // L'aperçu de boîte de réception : la première phrase du message, faute
      // de quoi les clients y déversent le début du balisage.
      apercu: message.corps.trim().slice(0, 140),
      titre: message.titre,
      paragraphes: blocs,
      pied: pied(email, desinscription),
    }),
    text: texte(message, email, desinscription),
    ...(process.env.MAIL_REPONSE ? { reply_to: process.env.MAIL_REPONSE } : {}),
    headers: {
      "List-Unsubscribe": `<mailto:${desinscription}?subject=Desinscription>`,
    },
  }));

  try {
    const reponse = await fetch(RESEND_LOT, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${cle}`,
      },
      body: JSON.stringify(lot),
      cache: "no-store",
      signal: AbortSignal.timeout(DELAI_MS),
    });

    if (!reponse.ok) {
      const detail = await reponse.text().catch(() => "");
      /* 429 mérite son propre message : c'est le plafond du forfait, pas une
         panne, et la conduite à tenir n'est pas la même — on attend, on ne
         corrige rien. */
      const cause =
        reponse.status === 429
          ? "Plafond d'envoi Resend atteint. Reprends plus tard : la file garde sa place."
          : `Resend a répondu ${reponse.status}. ${detail.slice(0, 200)}`;
      return { envoyes: 0, ecartees, erreur: cause };
    }

    return { envoyes: valides.length, ecartees, erreur: null };
  } catch (cause) {
    console.error("[campagne] envoi impossible :", cause);
    return {
      envoyes: 0,
      ecartees,
      erreur: "Envoi impossible : réseau ou délai dépassé.",
    };
  }
}

/** L'aperçu affiché dans le backoffice avant de lancer quoi que ce soit. */
export function apercuHtml(message: Message, email: string): string {
  const expediteur = process.env.MAIL_EXPEDITEUR ?? "expediteur@exemple.sn";
  const desinscription = adresseSeule(process.env.MAIL_REPONSE || expediteur);
  return enveloppe({
    objet: message.objet,
    apercu: message.corps.trim().slice(0, 140),
    titre: message.titre,
    paragraphes: paragraphes(message.corps),
    pied: pied(email, desinscription),
  });
}
