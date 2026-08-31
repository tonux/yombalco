"use server";

import { normaliserAdresse } from "@/lib/adresse";
import { confirmerInscription } from "@/lib/courriel";
import type { EtatInscription } from "@/lib/inscription";

/**
 * Liste de diffusion de la page d'attente.
 *
 * Les inscriptions partent au CMS (Directus) et non plus dans un fichier local :
 * l'hébergement de production a un disque jetable, une écriture sur place serait
 * perdue à chaque déploiement — et refusée d'emblée sur Netlify, dont le système
 * de fichiers est en lecture seule.
 */
const CMS = "https://cms.communautesenegalaise.com/items/yombal_register";

/** Au-delà, on rend la main au visiteur plutôt que de le laisser attendre. */
const DELAI_MS = 10_000;

const OK: EtatInscription = {
  statut: "ok",
  message: "Inscription enregistrée. Tu recevras le plan d'action.",
};
const DEJA: EtatInscription = {
  statut: "deja",
  message: "Cette adresse est déjà inscrite. À bientôt.",
};
const ERREUR: EtatInscription = {
  statut: "erreur",
  message: "L'enregistrement a échoué. Réessaie dans un moment.",
};

/**
 * Le code d'erreur que Directus renvoie sur violation d'unicité. Il n'arrive
 * que si la colonne `email` porte bien une contrainte unique côté CMS : sans
 * elle, un doublon est accepté et le visiteur reçoit une confirmation — ce qui
 * n'est pas faux de son point de vue, seulement redondant en base.
 */
const DOUBLON = "RECORD_NOT_UNIQUE";

async function codeErreurDirectus(reponse: Response): Promise<string | null> {
  try {
    const corps = await reponse.json();
    return corps?.errors?.[0]?.extensions?.code ?? null;
  } catch {
    return null; // réponse vide ou non-JSON : rien à en tirer
  }
}

async function enregistrer(email: string): Promise<EtatInscription> {
  const jeton = process.env.APP_TOKEN;
  if (!jeton) {
    // Panne de configuration, pas panne du visiteur : on la trace pour qu'elle
    // se voie dans les journaux, et on lui répond comme d'un incident passager.
    console.error("[inscription] APP_TOKEN absent : envoi au CMS impossible.");
    return ERREUR;
  }

  const reponse = await fetch(CMS, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${jeton}`,
    },
    body: JSON.stringify({ email }),
    // Next met en cache les `fetch` du serveur ; sur une écriture, jamais.
    cache: "no-store",
    signal: AbortSignal.timeout(DELAI_MS),
  });

  if (reponse.ok) return OK;

  const code = await codeErreurDirectus(reponse);
  if (code === DOUBLON) return DEJA;

  // Le jeton n'est jamais journalisé — seulement ce qui aide à diagnostiquer.
  // Un 401 ou un 403 ici désigne le jeton, pas le visiteur.
  console.error(
    `[inscription] CMS a répondu ${reponse.status}${code ? ` (${code})` : ""}.`,
  );
  return ERREUR;
}

export async function inscrire(
  _precedent: EtatInscription,
  donnees: FormData,
): Promise<EtatInscription> {
  // Champ leurre : un humain ne le voit pas, un robot le remplit. On répond
  // comme si tout allait bien plutôt que de lui signaler qu'il est repéré.
  if (donnees.get("site")) return { statut: "ok", message: "C'est noté." };

  const saisie = String(donnees.get("email") ?? "").trim();
  if (!saisie) {
    return { statut: "invalide", message: "Indique une adresse e-mail." };
  }

  /* Le même contrôle que l'import et que l'envoi : ce qui entre en base doit
     pouvoir en ressortir vers Resend, qui refuse un lot entier de cent
     messages pour une seule adresse malformée. Le visiteur est prévenu tout de
     suite — c'est le seul moment où quelqu'un peut encore corriger la sienne. */
  const email = normaliserAdresse(saisie);
  if (!email) {
    return {
      statut: "invalide",
      message: "Cette adresse ne semble pas valide. Vérifie-la.",
    };
  }

  try {
    const resultat = await enregistrer(email);

    /* La confirmation ne part qu'à une inscription neuve : ni au robot, qui
       sort plus haut, ni à qui redonne une adresse déjà connue.

       Elle est attendue, et non lâchée en arrière-plan : l'hébergement fige la
       fonction dès la réponse rendue, une promesse encore en vol y serait
       tuée. `confirmerInscription` ne lève jamais — l'inscription est acquise,
       un envoi raté ne doit pas la renier aux yeux du visiteur. */
    if (resultat.statut === "ok") await confirmerInscription(email);

    return resultat;
  } catch (cause) {
    // Réseau injoignable, délai dépassé, CMS à l'arrêt : le visiteur n'a pas à
    // lire l'incident, mais il doit rester dans les journaux.
    console.error("[inscription] envoi au CMS impossible :", cause);
    return ERREUR;
  }
}
