"use server";

import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { EtatInscription } from "@/lib/inscription";

/**
 * Liste de diffusion de la page d'attente.
 *
 * Le prototype n'a pas de base de données : les inscriptions sont ajoutées à un
 * fichier CSV tenu hors du dépôt. C'est suffisant pour une page d'attente
 * hébergée sur une machine à disque persistant. Sur un hébergement sans
 * écriture (Vercel, Netlify) ou dès que le volume grandit, il faut remplacer le
 * corps d'`enregistrer` par un appel au service d'emailing — le reste du
 * fichier n'a pas à changer.
 */
const DOSSIER = path.join(process.cwd(), ".data");
const FICHIER = path.join(DOSSIER, "liste-diffusion.csv");

/** Volontairement permissif : on refuse l'évidemment faux, pas l'inhabituel. */
const FORME_EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

async function dejaInscrit(email: string) {
  try {
    const brut = await readFile(FICHIER, "utf8");
    return brut
      .split("\n")
      .some((ligne) => ligne.split(",")[0]?.trim() === email);
  } catch {
    return false; // fichier absent : personne n'est encore inscrit
  }
}

async function enregistrer(email: string) {
  await mkdir(DOSSIER, { recursive: true });
  await appendFile(FICHIER, `${email},${new Date().toISOString()}\n`, "utf8");
}

export async function inscrire(
  _precedent: EtatInscription,
  donnees: FormData,
): Promise<EtatInscription> {
  // Champ leurre : un humain ne le voit pas, un robot le remplit. On répond
  // comme si tout allait bien plutôt que de lui signaler qu'il est repéré.
  if (donnees.get("site")) return { statut: "ok", message: "C'est noté." };

  const email = String(donnees.get("email") ?? "")
    .trim()
    .toLowerCase();

  if (!email) {
    return { statut: "invalide", message: "Indique une adresse e-mail." };
  }
  if (email.length > 254 || !FORME_EMAIL.test(email)) {
    return {
      statut: "invalide",
      message: "Cette adresse ne semble pas valide. Vérifie-la.",
    };
  }

  try {
    if (await dejaInscrit(email)) {
      return {
        statut: "deja",
        message: "Cette adresse est déjà inscrite. À bientôt.",
      };
    }
    await enregistrer(email);
    return {
      statut: "ok",
      message: "Inscription enregistrée. Tu recevras le plan d'action.",
    };
  } catch {
    return {
      statut: "erreur",
      message: "L'enregistrement a échoué. Réessaie dans un moment.",
    };
  }
}
