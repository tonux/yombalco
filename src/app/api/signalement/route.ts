import { NextResponse } from "next/server";
import { adresse, autorise } from "@/lib/limite-debit";
import {
  CHAMPS,
  LIMITES,
  REGIONS,
  SECTEURS,
  estAudio,
  estPhoto,
} from "@/lib/signalement";
import { enregistrer, type Piece, type Signalement } from "@/lib/signalements";

/**
 * La réception d'un signalement citoyen.
 *
 * Une route et non une action serveur : les actions passent par un corps
 * sérialisé plafonné à 1 Mo par défaut, ce qui refuserait deux photos et une
 * note vocale. Une route lit le `multipart/form-data` tel quel.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* Cinq envois par quart d'heure et par adresse : de quoi signaler plusieurs
   produits d'affilée dans un même marché, pas de quoi inonder la file. */
const QUOTA = 5;
const FENETRE_MS = 15 * 60 * 1000;

/* Le budget de l'envoi entier, tenu dans `LIMITES` et partagé avec le
   formulaire — qui le vérifie avant de partir, pour que le refus arrive avec
   les saisies encore à l'écran plutôt qu'après une longue montée. */
const CORPS_OCTETS_MAX = LIMITES.ENVOI_OCTETS_MAX;

const trop = (octets: number) => `${(octets / 1024 / 1024).toFixed(1)} Mo`;

const invalide = (message: string) =>
  NextResponse.json({ statut: "invalide", message }, { status: 400 });

const erreur = (message: string, code = 500) =>
  NextResponse.json({ statut: "erreur", message }, { status: code });

/** Coupe et normalise une saisie libre ; la chaîne vide devient `null`. */
function texte(valeur: FormDataEntryValue | null, max: number): string | null {
  if (typeof valeur !== "string") return null;
  /* Les caractères de contrôle n'ont rien à faire dans une saisie humaine, et
     un `\0` casse certains pilotes de base. La tabulation et le retour à la
     ligne restent, ils font partie d'un récit. */
  const propre = valeur
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
  return propre ? propre.slice(0, max) : null;
}

/** Une valeur de liste fermée : ce qui n'y figure pas est écarté, pas refusé. */
function dansListe(
  valeur: FormDataEntryValue | null,
  liste: readonly string[],
): string | null {
  return typeof valeur === "string" && liste.includes(valeur) ? valeur : null;
}

const estFichier = (v: FormDataEntryValue | null): v is File =>
  v instanceof File && v.size > 0;

export async function POST(requete: Request) {
  const ip = adresse(requete.headers);
  if (!autorise(ip, QUOTA, FENETRE_MS)) {
    return erreur(
      "Trop d'envois depuis cet appareil. Réessaie dans un quart d'heure.",
      429,
    );
  }

  const annonce = Number(requete.headers.get("content-length") ?? 0);
  if (annonce > CORPS_OCTETS_MAX) {
    return invalide(
      `L'envoi pèse ${trop(annonce)}, au-delà des ${trop(CORPS_OCTETS_MAX)} acceptés. ` +
        "Retire une photo, ou renvoie une note vocale plus courte.",
    );
  }

  let corps: FormData;
  try {
    corps = await requete.formData();
  } catch {
    return invalide("Envoi illisible. Recommence depuis le formulaire.");
  }

  // Leurre : un humain ne voit pas ce champ, un robot le remplit. On lui répond
  // comme si tout allait bien plutôt que de lui signaler qu'il est repéré.
  if (corps.get(CHAMPS.leurre)) {
    return NextResponse.json({ statut: "ok", reference: "SG-0000-0000" });
  }

  /* --------------------------------------------------- ce qui est déclaré */

  const produit = texte(corps.get(CHAMPS.produit), LIMITES.PRODUIT_MAX);
  if (!produit || produit.length < 2) {
    return invalide("Indique le produit ou le service concerné.");
  }

  const anonyme = corps.get(CHAMPS.anonyme) === "true";
  const description = texte(
    corps.get(CHAMPS.description),
    LIMITES.DESCRIPTION_MAX,
  );

  /* --------------------------------------------------------- les fichiers */

  const photos: Piece[] = [];
  for (const brut of corps.getAll(CHAMPS.photos)) {
    if (!estFichier(brut)) continue;
    if (photos.length >= LIMITES.PHOTOS_MAX) {
      return invalide("Deux photos au maximum.");
    }
    if (!estPhoto(brut.type)) {
      return invalide("Une des pièces n'est pas une image reconnue.");
    }
    if (brut.size > LIMITES.PHOTO_OCTETS_MAX) {
      return invalide(
        `Une photo pèse ${trop(brut.size)}, au-delà des ${trop(LIMITES.PHOTO_OCTETS_MAX)} ` +
          "acceptés par pièce. Reprends-la depuis le formulaire, qui la réduira.",
      );
    }
    photos.push({
      fichier: brut,
      titre: `Signalement — ${produit} — photo ${photos.length + 1}`,
    });
  }

  let audio: Piece | null = null;
  const brutAudio = corps.get(CHAMPS.audio);
  if (estFichier(brutAudio)) {
    if (!estAudio(brutAudio.type)) {
      return invalide("Le format de la note vocale n'est pas reconnu.");
    }
    if (brutAudio.size > LIMITES.AUDIO_OCTETS_MAX) {
      return invalide("La note vocale est trop longue.");
    }
    audio = { fichier: brutAudio, titre: `Signalement — ${produit} — note vocale` };
  }

  /* Le budget, repesé sur ce qui est réellement arrivé. `content-length` est
     déclaré par le client : il peut manquer, et il peut mentir. Ce contrôle-ci
     porte sur les octets en main, et c'est lui qui fait foi. */
  const porte =
    photos.reduce((somme, p) => somme + p.fichier.size, 0) +
    (audio?.fichier.size ?? 0);
  if (porte > LIMITES.ENVOI_OCTETS_MAX) {
    return invalide(
      `Les pièces jointes pèsent ${trop(porte)}, au-delà des ` +
        `${trop(LIMITES.ENVOI_OCTETS_MAX)} acceptés. Retire une photo, ou renvoie ` +
        "une note vocale plus courte.",
    );
  }

  /* Le nom du produit seul ne documente rien : il faut au moins un récit, une
     voix ou une image derrière. C'est la seule exigence de fond du formulaire
     — tout le reste est facultatif, y compris l'identité. */
  if (!description && !audio && !photos.length) {
    return invalide(
      "Ajoute au moins une photo, une description ou une note vocale.",
    );
  }

  const dureeBrute = Number(corps.get(CHAMPS.audioDuree));
  const note_vocale_duree =
    audio && Number.isFinite(dureeBrute) && dureeBrute > 0
      ? Math.min(Math.round(dureeBrute), LIMITES.AUDIO_SECONDES_MAX)
      : null;

  /* ------------------------------------------------------- l'identité, ou pas */

  /* L'anonymat n'est pas un affichage : rien n'est enregistré. Ce que le
     formulaire n'envoie pas, la route l'écarterait de toute façon — un champ
     resté rempli avant que la case soit cochée ne doit pas se retrouver en
     base à l'insu de qui l'a décochée. */
  const signalement: Signalement = {
    produit,
    secteur: dansListe(corps.get(CHAMPS.secteur), SECTEURS),
    marque: texte(corps.get(CHAMPS.marque), LIMITES.MARQUE_MAX),
    anonyme,
    region: anonyme ? null : dansListe(corps.get(CHAMPS.region), REGIONS),
    commune: anonyme ? null : texte(corps.get(CHAMPS.commune), LIMITES.COMMUNE_MAX),
    contact: anonyme ? null : texte(corps.get(CHAMPS.contact), LIMITES.CONTACT_MAX),
    description,
    note_vocale_duree,
  };

  try {
    const reference = await enregistrer(signalement, photos, audio);
    return NextResponse.json({ statut: "ok", reference });
  } catch (cause) {
    /* Ni le contenu du signalement ni le jeton ne sont journalisés : seulement
       de quoi diagnostiquer. Un 403 ici désigne les droits du jeton public sur
       la collection ou sur les fichiers. */
    console.error("[signalement] envoi au CMS impossible :", cause);
    return erreur(
      "L'envoi a échoué et rien n'a été enregistré. Tes saisies sont encore à l'écran : réessaie dans un moment.",
    );
  }
}
