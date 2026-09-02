import { lireFichier } from "@/lib/admin/signalements";
import { sessionValide } from "@/lib/admin/session";

/**
 * Les pièces d'un signalement, servies au backoffice.
 *
 * La médiathèque du CMS n'est pas ouverte : `/assets/<id>` réclame un jeton, et
 * ce jeton ne peut pas descendre dans le navigateur — il donnerait accès à la
 * liste de diffusion et à tous les dossiers. Cette route fait donc le relais :
 * elle vérifie la session du backoffice, va chercher le fichier avec
 * `ADMIN_TOKEN`, et repasse le flux tel quel.
 *
 * L'alternative — rendre le dossier de médiathèque public — mettrait les photos
 * et les voix des signalants à la portée de quiconque devine une URL.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* La clé d'un fichier Directus est un UUID. Le motif n'est pas un contrôle de
   confort : sans lui, un identifiant fabriqué (`../../users/me`) partirait tel
   quel dans le chemin appelé au CMS. */
const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* Ce qui est recopié de la réponse du CMS. Tout le reste est écarté : les
   en-têtes de cache ou d'origine du CMS ne valent pas pour notre route. */
const REPRIS = [
  "content-type",
  "content-length",
  "content-range",
  "accept-ranges",
  "etag",
  "last-modified",
] as const;

/** De quoi donner une extension au fichier téléchargé, sans second appel. */
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/mpeg": "mp3",
  "audio/aac": "aac",
  "audio/wav": "wav",
};

export async function GET(
  requete: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await sessionValide())) {
    return new Response("Session expirée.", { status: 401 });
  }

  const { id } = await params;
  if (!UUID.test(id)) {
    return new Response("Identifiant de fichier invalide.", { status: 400 });
  }

  let amont: Response;
  try {
    amont = await lireFichier(id, requete.headers.get("range"));
  } catch (cause) {
    console.error("[admin] pièce illisible :", cause);
    return new Response("Le CMS ne répond pas.", { status: 502 });
  }

  if (!amont.ok && amont.status !== 206) {
    /* Le 403 est le cas fréquent, et il ne veut pas dire « fichier absent » :
       il désigne `ADMIN_TOKEN`, à qui il manque la lecture de
       `directus_files`. Le journal le nomme, la réponse reste sobre. */
    console.error(`[admin] pièce ${id} refusée par le CMS (${amont.status})`);
    return new Response(
      amont.status === 404
        ? "Pièce introuvable en médiathèque."
        : "Pièce inaccessible.",
      { status: amont.status === 404 ? 404 : 502 },
    );
  }

  const entetes = new Headers();
  for (const cle of REPRIS) {
    const valeur = amont.headers.get(cle);
    if (valeur) entetes.set(cle, valeur);
  }

  /* Un fichier téléversé par un inconnu : il est servi, jamais deviné. Sans
     `nosniff`, un navigateur pourrait lire en HTML ce que le CMS annonce en
     image, et l'exécuter sur notre origine — celle qui porte le cookie de
     session du backoffice. */
  entetes.set("x-content-type-options", "nosniff");
  entetes.set("content-security-policy", "default-src 'none'; sandbox");
  // Privé : un cache partagé ne doit jamais garder la photo d'un signalement.
  entetes.set("cache-control", "private, max-age=3600");

  if (new URL(requete.url).searchParams.has("telecharger")) {
    const type = (amont.headers.get("content-type") ?? "").split(";")[0]!.trim();
    const extension = EXTENSIONS[type.toLowerCase()];
    entetes.set(
      "content-disposition",
      `attachment; filename="${id}${extension ? `.${extension}` : ""}"`,
    );
  }

  return new Response(amont.body, { status: amont.status, headers: entetes });
}
