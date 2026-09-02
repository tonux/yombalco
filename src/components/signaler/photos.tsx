"use client";

import { useEffect, useRef, useState } from "react";
import { compresser } from "@/lib/photo";
import { LIMITES } from "@/lib/signalement";
import { s, sx } from "@/lib/poc/style";

export type PhotoChoisie = {
  /** Clé de rendu : deux photos peuvent porter le même nom de fichier. */
  cle: string;
  fichier: File;
  apercu: string;
};

const poids = (octets: number) =>
  octets >= 1024 * 1024
    ? `${(octets / 1024 / 1024).toFixed(1)} Mo`
    : `${Math.round(octets / 1024)} Ko`;

export function Photos({
  photos,
  onChange,
}: {
  photos: PhotoChoisie[];
  onChange: (photos: PhotoChoisie[]) => void;
}) {
  const champ = useRef<HTMLInputElement>(null);
  const [travail, setTravail] = useState(false);
  /* Une photo écartée est dite ici, au moment du choix. La refuser plus tard,
     à l'envoi, obligerait à deviner laquelle des deux est en cause après une
     montée qui a pris une minute. */
  const [refus, setRefus] = useState<string | null>(null);

  /* Les URL d'aperçu tiennent en mémoire tant qu'on ne les libère pas. Le
     nettoyage se fait au démontage sur la liste vue en dernier — d'où la
     référence, une dépendance sur `photos` relancerait l'effet à chaque ajout
     et révoquerait des aperçus encore affichés. */
  const vivantes = useRef<PhotoChoisie[]>(photos);
  vivantes.current = photos;
  useEffect(
    () => () => {
      for (const p of vivantes.current) URL.revokeObjectURL(p.apercu);
    },
    [],
  );

  const reste = LIMITES.PHOTOS_MAX - photos.length;

  async function ajouter(fichiers: FileList | null) {
    if (!fichiers?.length) return;
    setTravail(true);
    setRefus(null);
    try {
      const retenus = Array.from(fichiers).slice(0, reste);
      const candidats = await Promise.all(
        retenus.map(async (brut) => ({
          cle: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          fichier: await compresser(brut),
        })),
      );

      /* Le poids est pesé après réduction, pas avant : une photo de 8 Mo prise
         au téléphone en fait 120 Ko une fois passée par le canevas, et la
         refuser sur sa taille d'origine écarterait des envois parfaitement
         valables. Ce qui reste trop lourd ici, c'est ce que la réduction n'a
         pas pu traiter. */
      const trop = candidats.filter(
        (c) => c.fichier.size > LIMITES.PHOTO_OCTETS_MAX,
      );
      const gardes = candidats.filter(
        (c) => c.fichier.size <= LIMITES.PHOTO_OCTETS_MAX,
      );

      if (trop.length) {
        setRefus(
          trop.length > 1
            ? `${trop.length} photos sont trop lourdes (plus de ${poids(LIMITES.PHOTO_OCTETS_MAX)} chacune) et n'ont pas été retenues. Reprends-les avec l'appareil du téléphone.`
            : `Cette photo est trop lourde (${poids(trop[0]!.fichier.size)}, maximum ${poids(LIMITES.PHOTO_OCTETS_MAX)}). Reprends-la avec l'appareil du téléphone, ou choisis-en une autre.`,
        );
      }

      if (gardes.length) {
        onChange([
          ...photos,
          ...gardes.map((c) => ({ ...c, apercu: URL.createObjectURL(c.fichier) })),
        ]);
      }
    } finally {
      setTravail(false);
      // Sans cette remise à zéro, choisir deux fois le même fichier après
      // l'avoir retiré ne déclencherait aucun événement.
      if (champ.current) champ.current.value = "";
    }
  }

  function retirer(cle: string) {
    const partante = photos.find((p) => p.cle === cle);
    if (partante) URL.revokeObjectURL(partante.apercu);
    onChange(photos.filter((p) => p.cle !== cle));
  }

  return (
    <>
      <input
        ref={champ}
        type="file"
        accept="image/*"
        multiple
        /* Pas d'attribut `capture` ici, et c'est délibéré : il ouvre l'appareil
           photo directement et **retire** l'accès à la galerie sur Android
           comme sur iOS. Beaucoup de signalements se font le soir, à partir
           d'une photo prise dans la journée ou reçue par messagerie. Sans lui,
           le téléphone propose les deux — appareil ou pellicule — et le choix
           revient à qui signale. */
        onChange={(e) => ajouter(e.target.files)}
        style={s("position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; border:0;")}
        id="photos"
      />

      {photos.length > 0 && (
        <div style={s("display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-bottom:12px;")}>
          {photos.map((photo, index) => (
            <figure
              key={photo.cle}
              style={s("margin:0; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bloc); overflow:hidden; background:var(--fond);")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.apercu}
                alt={`Photo ${index + 1} jointe au signalement`}
                style={s("display:block; width:100%; height:132px; object-fit:cover;")}
              />
              <figcaption style={s("display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; font-size:12px; color:var(--tertiaire);")}>
                <span>Photo {index + 1} · {poids(photo.fichier.size)}</span>
                <button
                  type="button"
                  onClick={() => retirer(photo.cle)}
                  className="poc-ligne"
                  style={s("padding:4px 9px; font-size:12px; font-weight:700; border:1px solid var(--rouge-bordure); border-radius:var(--r-pastille); background:var(--rouge-clair); color:var(--rouge-fonce); cursor:pointer;")}
                >
                  Retirer
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {reste > 0 && (
        <label
          htmlFor="photos"
          className="poc-preuve"
          style={sx("display:block; width:100%; border-radius:var(--r-carte); cursor:pointer; overflow:hidden;", {
            border: "var(--trait) dashed var(--gris-clair)",
            background: travail ? "var(--jaune-clair)" : "var(--champ-fond)",
          })}
        >
          <div style={s("min-height:120px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:7px; padding:18px; text-align:center; background-image:repeating-linear-gradient(135deg, rgba(10,10,10,.035) 0 8px, transparent 8px 16px);")}>
            <span style={s("font-size:14px; font-weight:700; color:var(--noir);")}>
              {travail
                ? "Préparation de la photo…"
                : photos.length
                  ? "Ajouter une seconde photo"
                  : "Prendre ou choisir une photo"}
            </span>
            <span style={s("font-size:12.5px; color:var(--tertiaire); line-height:1.5; max-width:330px;")}>
              Étiquette, rayon, facture, affichage, ticket : ce qui rend le fait
              vérifiable. Prends-la maintenant ou choisis-la dans ta galerie.
              Deux photos au maximum.
            </span>
          </div>
        </label>
      )}

      {refus && (
        <p
          role="status"
          style={s("margin:10px 0 0; padding:11px 13px; border-radius:var(--r-bloc); background:var(--jaune-clair); border:var(--trait-fin) solid var(--jaune-bordure); color:var(--jaune-texte); font-size:13px; line-height:1.5;")}
        >
          {refus}
        </p>
      )}

      <p style={s("margin:10px 0 0; font-size:12.5px; line-height:1.55; color:var(--tertiaire);")}>
        Les photos sont réduites et ré-encodées <strong>sur ton téléphone</strong>{" "}
        avant l&apos;envoi : les coordonnées GPS et le modèle d&apos;appareil
        qu&apos;elles contenaient ne partent pas avec elles.
      </p>
    </>
  );
}
