"use client";

import { useEffect, useRef, useState } from "react";
import { LIMITES, duree, typeSimple } from "@/lib/signalement";
import { s, sx } from "@/lib/poc/style";

export type NoteVocale = {
  fichier: File;
  /** URL d'objet pour la réécoute avant envoi. */
  ecoute: string;
  secondes: number;
};

/**
 * Les formats que les navigateurs savent produire, du plus léger au plus
 * répandu. Chrome et Firefox donnent du WebM/Opus, Safari du MP4/AAC — aucun
 * ne connaît les deux, d'où l'essai en cascade plutôt qu'un format imposé.
 */
const FORMATS = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
];

const EXTENSIONS: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
};

function formatRetenu(): string | undefined {
  // `typeof` et non `?.` : sur un navigateur sans `MediaRecorder`, l'accès à
  // une propriété d'un global non déclaré lève une ReferenceError.
  if (
    typeof MediaRecorder === "undefined" ||
    typeof MediaRecorder.isTypeSupported !== "function"
  ) {
    return undefined;
  }
  return FORMATS.find((f) => MediaRecorder.isTypeSupported(f));
}

export function NoteVocaleChamp({
  note,
  onChange,
}: {
  note: NoteVocale | null;
  onChange: (note: NoteVocale | null) => void;
}) {
  /* Optimiste au départ : le rendu serveur, qui ne peut rien constater,
     affiche le bouton d'enregistrement — celui que verront presque tous les
     visiteurs. Le repli ne prend sa place qu'après vérification, plutôt que de
     s'afficher une fraction de seconde à tout le monde. */
  const [dispo, setDispo] = useState(true);
  const [actif, setActif] = useState(false);
  const [secondes, setSecondes] = useState(0);
  const [souci, setSouci] = useState<string | null>(null);

  const magneto = useRef<MediaRecorder | null>(null);
  const flux = useRef<MediaStream | null>(null);
  const morceaux = useRef<Blob[]>([]);
  const debut = useRef(0);

  /* Le support est constaté après l'hydratation : `MediaRecorder` n'existe pas
     côté serveur, et un rendu qui en dépendrait divergerait du client. */
  useEffect(() => {
    setDispo(
      typeof MediaRecorder !== "undefined" &&
        typeof navigator !== "undefined" &&
        !!navigator.mediaDevices?.getUserMedia,
    );
  }, []);

  /* Le micro reste allumé tant que les pistes ne sont pas arrêtées — la
     pastille rouge du navigateur resterait après avoir quitté la page. */
  useEffect(
    () => () => {
      flux.current?.getTracks().forEach((piste) => piste.stop());
    },
    [],
  );

  // Le compteur, et l'arrêt automatique quand la durée maximale est atteinte.
  useEffect(() => {
    if (!actif) return;
    const battement = setInterval(() => {
      const ecoule = (Date.now() - debut.current) / 1000;
      setSecondes(ecoule);
      if (ecoule >= LIMITES.AUDIO_SECONDES_MAX) arreter();
    }, 200);
    return () => clearInterval(battement);
    // `arreter` ne dépend que de références : la refermer ici est sans risque.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actif]);

  async function demarrer() {
    setSouci(null);
    try {
      /* Le micro est demandé avec les traitements du navigateur : sur un
         marché, l'annulation d'écho et la réduction de bruit font la
         différence entre une voix qu'on transcrit et une voix qu'on devine.
         Une seule voie suffit — la parole n'a pas de stéréo, et deux voies
         doubleraient le fichier. */
      const capture = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      flux.current = capture;

      const format = formatRetenu();
      /* Le débit est imposé. Sans consigne, le navigateur enregistre la voix
         comme il enregistrerait de la musique : les notes déjà reçues montent
         à 215 kbit/s, soit 3,6 Mo pour deux minutes — au bord du plafond
         d'envoi à elles seules, sur une connexion mobile qui les fait déjà
         attendre. */
      const enregistreur = new MediaRecorder(capture, {
        audioBitsPerSecond: LIMITES.AUDIO_BITS_PAR_SECONDE,
        ...(format ? { mimeType: format } : {}),
      });
      morceaux.current = [];

      enregistreur.ondataavailable = (evenement) => {
        if (evenement.data.size) morceaux.current.push(evenement.data);
      };

      enregistreur.onstop = () => {
        capture.getTracks().forEach((piste) => piste.stop());
        flux.current = null;

        const type = enregistreur.mimeType || format || "audio/webm";
        const blob = new Blob(morceaux.current, { type });
        const ecoule = (Date.now() - debut.current) / 1000;

        // Sous une seconde, c'est un faux départ, pas une note : on ne garde
        // rien plutôt que d'envoyer un souffle au modérateur.
        if (blob.size < 1024 || ecoule < 1) {
          setSouci("Enregistrement trop court. Reprends en parlant après le décompte.");
          return;
        }

        const extension = EXTENSIONS[typeSimple(type)] ?? "webm";
        onChange({
          fichier: new File([blob], `note-vocale.${extension}`, { type }),
          ecoute: URL.createObjectURL(blob),
          secondes: Math.round(ecoule),
        });
      };

      debut.current = Date.now();
      setSecondes(0);
      enregistreur.start();
      magneto.current = enregistreur;
      setActif(true);
    } catch (cause) {
      /* Le refus du micro est le cas courant, pas une panne : on le dit sans
         dramatiser, et la description écrite reste ouverte juste au-dessus. */
      const refus =
        cause instanceof DOMException &&
        (cause.name === "NotAllowedError" || cause.name === "SecurityError");
      setSouci(
        refus
          ? "L'accès au micro a été refusé. Tu peux l'autoriser dans les réglages du navigateur, ou écrire ta description."
          : "Le micro n'a pas pu démarrer sur cet appareil. Écris plutôt ta description.",
      );
      flux.current?.getTracks().forEach((piste) => piste.stop());
      flux.current = null;
    }
  }

  function arreter() {
    if (magneto.current?.state === "recording") magneto.current.stop();
    magneto.current = null;
    setActif(false);
  }

  function effacer() {
    if (note) URL.revokeObjectURL(note.ecoute);
    onChange(null);
    setSecondes(0);
  }

  /* Repli quand le navigateur ne sait pas enregistrer : un choix de fichier
     audio, que les applications de dictée du téléphone savent alimenter. */
  if (!dispo && !note) {
    return (
      <>
        <input
          id="audio-fichier"
          type="file"
          accept="audio/*"
          onChange={(e) => {
            const fichier = e.target.files?.[0];
            if (!fichier) return;
            onChange({
              fichier,
              ecoute: URL.createObjectURL(fichier),
              secondes: 0,
            });
          }}
          style={s("width:100%; font-size:14px; color:var(--texte-2);")}
        />
        <p style={s("margin:8px 0 0; font-size:12.5px; color:var(--tertiaire);")}>
          Ce navigateur ne sait pas enregistrer directement : joins un fichier
          audio, ou écris ta description au-dessus.
        </p>
      </>
    );
  }

  if (note) {
    return (
      <div style={s("border:var(--trait-fin) solid var(--vert-bordure); background:var(--vert-tres-clair); border-radius:var(--r-bloc); padding:14px;")}>
        <div style={s("display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:10px;")}>
          <span style={s("font-size:13.5px; font-weight:700; color:var(--vert-fonce);")}>
            Note vocale enregistrée{note.secondes ? ` · ${duree(note.secondes)}` : ""}
          </span>
          <button
            type="button"
            onClick={effacer}
            className="poc-ligne"
            style={s("padding:6px 11px; font-size:12.5px; font-weight:700; border:1px solid var(--rouge-bordure); border-radius:var(--r-pastille); background:var(--rouge-clair); color:var(--rouge-fonce); cursor:pointer;")}
          >
            Recommencer
          </button>
        </div>
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <audio src={note.ecoute} controls style={s("width:100%; display:block;")} />
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={actif ? arreter : demarrer}
        style={sx("width:100%; min-height:60px; display:flex; align-items:center; justify-content:center; gap:11px; border-radius:var(--r-bouton); font-size:15px; font-weight:700; cursor:pointer;", {
          background: actif ? "var(--rouge)" : "var(--noir)",
          color: "#fff",
        })}
      >
        <span
          aria-hidden="true"
          style={sx("width:12px; height:12px; display:block;", {
            background: "#fff",
            borderRadius: actif ? "2px" : "999px",
            animation: actif ? "jp-battement 1.6s ease-in-out infinite" : undefined,
          })}
        />
        {actif
          ? `Arrêter · ${duree(secondes)}`
          : "Enregistrer une note vocale"}
      </button>

      <p
        role={souci ? "alert" : undefined}
        style={sx("margin:9px 0 0; font-size:12.5px; line-height:1.55;", {
          color: souci ? "var(--rouge-fonce)" : "var(--tertiaire)",
        })}
      >
        {souci ??
          `Parle en français, en wolof ou dans ta langue : la note est écoutée telle quelle. ${duree(LIMITES.AUDIO_SECONDES_MAX)} au maximum.`}
      </p>
    </>
  );
}
