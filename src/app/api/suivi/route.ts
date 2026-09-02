import { NextResponse } from "next/server";
import { adresse, autorise } from "@/lib/limite-debit";
import { avancement } from "@/lib/signalements";
import { normaliser } from "@/lib/suivi";

/**
 * La lecture publique de l'avancement d'un signalement.
 *
 * En POST et non en GET : une référence passée dans l'URL se retrouve dans les
 * journaux de l'hébergeur, dans l'historique du navigateur et dans l'en-tête
 * `referer` de la page suivante. Elle est la seule clé d'un dossier, y compris
 * anonyme — elle ne voyage donc que dans un corps de requête.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* Cinq recherches par quart d'heure et par adresse. Une référence fait huit
   caractères sur trente, soit ~6,5 × 10¹¹ combinaisons : à cinq essais le quart
   d'heure, un balayage complet prendrait des millions d'années. Le quota est
   là pour ça, et il laisse de la marge à qui recopie mal son papier. */
const QUOTA = 5;
const FENETRE_MS = 15 * 60 * 1000;

/* Une référence saisie ne dépasse pas quelques dizaines d'octets ; au-delà, ce
   n'est pas un formulaire qui parle. */
const CORPS_OCTETS_MAX = 512;

/* Un temps mort sur chaque échec. Il ne change rien pour qui s'est trompé une
   fois, et il retire tout intérêt aux rafales rapides entre deux fenêtres de
   quota — c'est la même idée que la demi-seconde du backoffice. */
const TEMPS_MORT_MS = 400;

const patienter = (ms: number) =>
  new Promise<void>((suite) => setTimeout(suite, ms));

export async function POST(requete: Request) {
  const annonce = Number(requete.headers.get("content-length") ?? 0);
  if (annonce > CORPS_OCTETS_MAX) {
    return NextResponse.json(
      { statut: "invalide", message: "Requête illisible." },
      { status: 400 },
    );
  }

  let saisie = "";
  try {
    const corps = (await requete.json()) as { reference?: unknown };
    if (typeof corps?.reference === "string") {
      saisie = corps.reference.slice(0, 64);
    }
  } catch {
    return NextResponse.json(
      { statut: "invalide", message: "Requête illisible." },
      { status: 400 },
    );
  }

  /* Le format est vérifié avant le quota : une référence mal recopiée ne coûte
     pas un essai. Ce n'est pas une faille — l'alphabet est écrit en toutes
     lettres sur l'écran de confirmation, le format ne se déduit pas d'ici. */
  const reference = normaliser(saisie);
  if (!reference) {
    return NextResponse.json(
      {
        statut: "invalide",
        message:
          "Cette référence n'a pas la bonne forme. Elle s'écrit SG- puis huit caractères, sans les lettres I, L, O, U ni les chiffres 0 et 1.",
      },
      { status: 400 },
    );
  }

  const ip = adresse(requete.headers);
  if (!autorise(`suivi:${ip}`, QUOTA, FENETRE_MS)) {
    return NextResponse.json(
      {
        statut: "erreur",
        message:
          "Trop de recherches depuis cet appareil. Réessaie dans un quart d'heure, avec la référence sous les yeux.",
      },
      { status: 429 },
    );
  }

  try {
    const dossier = await avancement(reference);

    if (!dossier) {
      await patienter(TEMPS_MORT_MS);
      return NextResponse.json(
        {
          statut: "introuvable",
          message:
            "Aucun dossier ne porte cette référence. Vérifie chaque caractère : elle t'a été donnée une seule fois, juste après l'envoi.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({ statut: "trouve", dossier });
  } catch (cause) {
    /* Ni la référence cherchée ni le jeton ne sont journalisés : seulement de
       quoi diagnostiquer. Un 403 remonté ici désigne les droits de lecture du
       jeton public, pas la saisie du visiteur. */
    console.error("[suivi] lecture du CMS impossible :", cause);
    return NextResponse.json(
      {
        statut: "erreur",
        message:
          "Le suivi est momentanément indisponible. Ton dossier, lui, n'a pas bougé : réessaie dans un moment.",
      },
      { status: 500 },
    );
  }
}
