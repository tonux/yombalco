/**
 * La préparation d'une photo avant envoi, côté navigateur.
 *
 * Deux raisons, et la seconde compte autant que la première :
 *
 * 1. **Le poids.** Un téléphone récent produit des fichiers de 4 à 8 Mo. Sur
 *    une connexion mobile sénégalaise, trois de ces fichiers font abandonner
 *    l'envoi. Ré-encodés à 1 600 px, ils tombent autour de 300 Ko.
 * 2. **Les métadonnées.** Un JPEG d'appareil photo transporte ses données EXIF
 *    — coordonnées GPS au mètre près, modèle et numéro de série de l'appareil,
 *    horodatage. Quelqu'un qui a choisi de rester anonyme les enverrait sans
 *    le savoir. Le passage par un canevas ne recopie que les pixels : tout le
 *    reste tombe.
 *
 * Le module n'est importé que par un composant client — il appelle des API de
 * navigateur qui n'existent pas côté serveur.
 */

/** Le grand côté visé. Une étiquette de prix reste lisible bien en dessous. */
const COTE_MAX = 1600;

/** Assez pour lire un prix et une étiquette, pas assez pour peser. */
const QUALITE = 0.72;

/**
 * Décode le fichier en respectant son orientation EXIF.
 *
 * `createImageBitmap` la lit et redresse l'image ; sans `imageOrientation`,
 * une photo prise en portrait ressortirait couchée, l'étiquette illisible. Le
 * repli par `<img>` s'appuie sur le redressement automatique que font
 * aujourd'hui les navigateurs à l'affichage.
 */
async function decoder(fichier: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(fichier, { imageOrientation: "from-image" });
    } catch {
      // Format non décodable par cette voie (HEIC sur certains navigateurs) :
      // on tente l'élément image, qui passe parfois là où l'autre échoue.
    }
  }

  const url = URL.createObjectURL(fichier);
  try {
    return await new Promise<HTMLImageElement>((resoudre, rejeter) => {
      const image = new Image();
      image.onload = () => resoudre(image);
      image.onerror = () => rejeter(new Error("image illisible"));
      image.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Renvoie une version allégée de la photo — ou le fichier d'origine si le
 * navigateur ne sait pas la produire.
 *
 * L'échec n'est jamais bloquant : mieux vaut un envoi lourd qu'un signalement
 * perdu. La route côté serveur a son propre plafond, elle refusera ce qui est
 * vraiment hors norme.
 */
export async function compresser(fichier: File): Promise<File> {
  if (!fichier.type.startsWith("image/")) return fichier;

  try {
    const source = await decoder(fichier);
    const { width: largeur, height: hauteur } = source;
    if (!largeur || !hauteur) return fichier;

    const ratio = Math.min(1, COTE_MAX / Math.max(largeur, hauteur));
    const canevas = document.createElement("canvas");
    canevas.width = Math.round(largeur * ratio);
    canevas.height = Math.round(hauteur * ratio);

    const contexte = canevas.getContext("2d");
    if (!contexte) return fichier;
    contexte.drawImage(source, 0, 0, canevas.width, canevas.height);
    if ("close" in source) source.close();

    const blob = await new Promise<Blob | null>((resoudre) =>
      canevas.toBlob(resoudre, "image/jpeg", QUALITE),
    );
    // Une photo déjà légère peut ressortir plus lourde qu'elle n'est entrée :
    // dans ce cas l'original vaut mieux, il a gardé sa définition.
    if (!blob || blob.size >= fichier.size) return fichier;

    const nom = fichier.name.replace(/\.[^.]+$/, "") || "photo";
    return new File([blob], `${nom}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch {
    return fichier;
  }
}
