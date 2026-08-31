"use server";

import { revalidatePath } from "next/cache";
import {
  adressesConnues,
  ajouter,
  marquer,
  rearmer,
  trancheEnAttente,
} from "@/lib/admin/abonnes";
import {
  apercuHtml,
  envoyerTranche,
  TAILLE_TRANCHE,
  type Message,
} from "@/lib/admin/campagne";
import { lireCsv } from "@/lib/admin/csv";
import { estAdresseValide, normaliserAdresse } from "@/lib/adresse";
import { exigerSession, fermerSession, ouvrirSession } from "@/lib/admin/session";
import type { EtatConnexion, EtatEnvoi, EtatImport } from "@/lib/admin/etats";

/* Chaque action revérifie la session. Une action serveur est une route HTTP à
   part entière : le fait que la page qui la déclare soit protégée n'empêche
   personne de l'appeler directement, avec son identifiant, depuis l'extérieur. */

export async function connecter(
  _precedent: EtatConnexion,
  donnees: FormData,
): Promise<EtatConnexion> {
  const identifiant = String(donnees.get("identifiant") ?? "").trim();
  const motDePasse = String(donnees.get("motdepasse") ?? "");

  if (!identifiant || !motDePasse) {
    return { erreur: "Renseigne l'identifiant et le mot de passe." };
  }

  if (!(await ouvrirSession(identifiant, motDePasse))) {
    // Un seul message pour les deux causes : dire laquelle des deux valeurs est
    // fausse revient à confirmer l'autre.
    return { erreur: "Identifiant ou mot de passe incorrect." };
  }

  revalidatePath("/admin");
  return { erreur: null };
}

export async function deconnecter(): Promise<void> {
  await fermerSession();
  revalidatePath("/admin");
}

/**
 * Import d'un CSV.
 *
 * Le fichier est lu, filtré contre les adresses déjà connues, puis inséré. Rien
 * n'est envoyé aux nouvelles adresses : un import de trois mille lignes qui
 * déclencherait trois mille confirmations à des gens ne se souvenant pas de
 * s'être inscrits est le plus sûr moyen de faire classer le domaine en
 * indésirable — et de perdre du même coup les inscrits légitimes.
 */
export async function importer(
  _precedent: EtatImport,
  donnees: FormData,
): Promise<EtatImport> {
  try {
    await exigerSession();

    const fichier = donnees.get("fichier");
    if (!(fichier instanceof File) || fichier.size === 0) {
      return { statut: "erreur", message: "Choisis un fichier CSV." };
    }
    if (fichier.size > 5_000_000) {
      return {
        statut: "erreur",
        message: "Fichier trop lourd (5 Mo maximum, soit environ 150 000 lignes).",
      };
    }

    const lecture = lireCsv(await fichier.text());
    if (!lecture.emails.length) {
      return {
        statut: "erreur",
        message:
          "Aucune adresse valide trouvée. Vérifie que le fichier contient une colonne d'adresses.",
      };
    }

    const connues = await adressesConnues();
    const neuves = lecture.emails.filter((e) => !connues.has(e));
    const { ajoutes, ignores } = await ajouter(neuves);

    revalidatePath("/admin");
    return {
      statut: "ok",
      message: `${ajoutes} adresse${ajoutes > 1 ? "s" : ""} ajoutée${ajoutes > 1 ? "s" : ""}.`,
      detail: {
        lues: lecture.emails.length,
        ajoutes,
        dejaConnues: lecture.emails.length - neuves.length,
        doublonsFichier: lecture.doublonsFichier,
        refuses: ignores,
        rejets: lecture.rejets.slice(0, 10),
      },
    };
  } catch (cause) {
    console.error("[admin] import impossible :", cause);
    return {
      statut: "erreur",
      message: cause instanceof Error ? cause.message : "Import impossible.",
    };
  }
}

/**
 * Envoie une tranche et rend la main.
 *
 * L'interface rappelle cette action tant qu'il reste des adresses en attente.
 * C'est le navigateur qui tient la boucle, et non le serveur : une fonction
 * serverless est coupée au bout de quelques dizaines de secondes, une boucle de
 * trois mille envois n'y survivrait pas. Le découpage a un second effet, plus
 * utile encore : l'opérateur voit la progression et peut arrêter.
 */
export async function envoyer(message: Message): Promise<EtatEnvoi> {
  try {
    await exigerSession();

    const objet = message.objet.trim();
    const titre = message.titre.trim();
    const corps = message.corps.trim();
    if (!objet || !titre || !corps) {
      return {
        statut: "erreur",
        envoyes: 0,
        ecartees: 0,
        exemples: [],
        restants: -1,
        message: "Message incomplet.",
      };
    }

    const tranche = await trancheEnAttente(TAILLE_TRANCHE);
    if (!tranche.length) {
      return {
        statut: "fini",
        envoyes: 0,
        ecartees: 0,
        exemples: [],
        restants: 0,
        message: "File vide.",
      };
    }

    /* Le tri a lieu ici parce que c'est ici qu'on connaît les identifiants. Une
       adresse malformée ne deviendra jamais envoyable : la laisser en attente
       la ferait revenir en tête de chaque tranche suivante — la file
       n'avancerait plus. On la sort donc de la file comme les autres, et on la
       signale à l'opérateur pour qu'il la corrige dans le CMS. */
    const valides = tranche.filter((a) => estAdresseValide(a.email));
    const ecartees = tranche.filter((a) => !estAdresseValide(a.email));

    const resultat = valides.length
      ? await envoyerTranche(
          valides.map((a) => a.email),
          { objet, titre, corps },
        )
      : { envoyes: 0, ecartees: [], erreur: null };

    if (ecartees.length) {
      console.error(
        `[campagne] ${ecartees.length} adresse(s) écartée(s) : ${ecartees
          .map((a) => JSON.stringify(a.email))
          .join(", ")}`,
      );
    }

    if (resultat.erreur) {
      /* L'envoi a échoué : rien de ce qui devait partir n'est marqué, la
         tranche repartira telle quelle à la reprise. Marquer avant d'être sûr,
         c'est perdre des destinataires en silence. Les écartées, elles, sont
         sorties quand même — aucune reprise ne les rendra envoyables, et sans
         cela la file resterait bloquée sur elles. */
      if (ecartees.length) {
        await marquer(
          ecartees.map((a) => a.id),
          true,
        );
      }
      return {
        statut: "erreur",
        envoyes: 0,
        ecartees: ecartees.length,
        exemples: ecartees.slice(0, 5).map((a) => a.email),
        restants: -1,
        message: resultat.erreur,
      };
    }

    /* Marqué après l'envoi, jamais avant. L'ordre inverse protégerait des
       doublons mais ferait disparaître des gens à la moindre panne ; dans ce
       sens-ci, le pire cas est qu'une tranche parte deux fois si le marquage
       échoue — un désagrément, pas une perte. */
    await marquer(
      tranche.map((a) => a.id),
      true,
    );

    const reste = await trancheEnAttente(1);
    revalidatePath("/admin");
    return {
      statut: reste.length ? "encours" : "fini",
      envoyes: resultat.envoyes,
      ecartees: ecartees.length,
      exemples: ecartees.slice(0, 5).map((a) => a.email),
      restants: reste.length ? -1 : 0,
      message: null,
    };
  } catch (cause) {
    console.error("[admin] envoi impossible :", cause);
    return {
      statut: "erreur",
      envoyes: 0,
      ecartees: 0,
      exemples: [],
      restants: -1,
      message: cause instanceof Error ? cause.message : "Envoi impossible.",
    };
  }
}

/** Remet toute la liste en attente, pour ouvrir une campagne suivante. */
export async function reouvrirFile(): Promise<{ remis: number; erreur: string | null }> {
  try {
    await exigerSession();
    const remis = await rearmer();
    revalidatePath("/admin");
    return { remis, erreur: null };
  } catch (cause) {
    console.error("[admin] réarmement impossible :", cause);
    return {
      remis: 0,
      erreur: cause instanceof Error ? cause.message : "Réarmement impossible.",
    };
  }
}

/**
 * Le message tel qu'il arrivera, rendu par le serveur.
 *
 * L'aperçu passe par le même gabarit que l'envoi, et non par une imitation
 * côté navigateur : un aperçu qui ne serait pas le message lui-même ne
 * servirait à rien — c'est justement l'écart qu'on cherche à voir avant de
 * l'expédier à des milliers de gens.
 */
export async function apercu(message: Message): Promise<string> {
  await exigerSession();
  return apercuHtml(
    {
      objet: message.objet.trim() || "(objet vide)",
      titre: message.titre.trim() || "(titre vide)",
      corps: message.corps.trim() || "(corps vide)",
    },
    "destinataire@exemple.sn",
  );
}

/** Envoi d'essai à une seule adresse, sans toucher à la file. */
export async function essai(
  message: Message,
  destinataire: string,
): Promise<{ erreur: string | null }> {
  try {
    await exigerSession();

    /* Le contrôle est refait ici pour nommer la cause : l'essai sert justement
       à vérifier avant l'envoi de masse, un « aucune adresse valide » y serait
       une énigme. */
    const cible = normaliserAdresse(destinataire);
    if (!cible) {
      return { erreur: "Cette adresse n'a pas une forme valide." };
    }

    const resultat = await envoyerTranche([cible], {
      objet: message.objet.trim(),
      titre: message.titre.trim(),
      corps: message.corps.trim(),
    });
    return { erreur: resultat.erreur };
  } catch (cause) {
    return {
      erreur: cause instanceof Error ? cause.message : "Envoi d'essai impossible.",
    };
  }
}
