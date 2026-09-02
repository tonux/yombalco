"use client";

import { useEffect, useRef, useState } from "react";
import { s, sx } from "@/lib/poc/style";

/**
 * Le lecteur des notes vocales.
 *
 * Les contrôles natifs du navigateur ne suffisent pas ici, et pas par goût :
 * les notes arrivent d'un `MediaRecorder` de téléphone, qui écrit un WebM « au
 * fil de l'eau ». Un tel fichier n'a ni durée dans son en-tête, ni index de
 * repères (`Cues`) — l'enregistreur ne sait pas où il s'arrêtera quand il
 * commence. Le navigateur annonce donc `duration = Infinity`, la barre native
 * reste morte et le clic pour se déplacer ne fait rien. C'est exactement ce
 * qu'on constatait : le son part, mais le dossier n'est pas écoutable.
 *
 * Trois réponses, dans cet ordre :
 *
 *  1. La durée est reconstituée en poussant la lecture à une position
 *     absurdement lointaine ; le navigateur lit alors le fichier jusqu'au bout,
 *     découvre la vraie fin, et publie la durée. On revient aussitôt à zéro.
 *     C'est aussi ce qui rend le déplacement possible : le fichier est dès lors
 *     entièrement en mémoire, et le navigateur peut viser dedans sans index.
 *     Le prix est assumé : ouvrir un dossier télécharge la note entière, là où
 *     `preload="metadata"` n'aurait pris que l'en-tête. C'est quelques
 *     mégaoctets, une seule fois — la route de relais les fait garder une heure
 *     par le navigateur — pour la seule pièce que beaucoup de dossiers
 *     contiennent.
 *  2. Tant que ce calcul n'a pas abouti, la durée annoncée à l'envoi
 *     (`note_vocale_duree`) tient la barre — elle est au dixième près.
 *  3. Un format que le navigateur ne sait pas décoder (Safari et le WebM/Opus)
 *     est dit franchement, avec le téléchargement en repli, plutôt que laissé
 *     sous la forme d'un lecteur muet.
 *
 * S'y ajoute ce dont on a besoin pour transcrire du wolof : reculer de dix
 * secondes, et ralentir.
 */

const VITESSES = [0.75, 1, 1.25, 1.5] as const;

/** Le saut arrière : la longueur d'une phrase qu'on n'a pas comprise. */
const SAUT = 10;

/** « 2:19 » — jamais d'heures : une note vocale plafonne à trois minutes. */
function horloge(secondes: number): string {
  if (!Number.isFinite(secondes) || secondes < 0) return "--:--";
  const entier = Math.floor(secondes);
  return `${Math.floor(entier / 60)}:${String(entier % 60).padStart(2, "0")}`;
}

export function Lecteur({
  src,
  telecharger,
  dureeAnnoncee,
}: {
  src: string;
  telecharger: string;
  /** Ce que le formulaire a mesuré à l'enregistrement, en secondes. */
  dureeAnnoncee: number | null;
}) {
  const audio = useRef<HTMLAudioElement>(null);

  const [enLecture, setEnLecture] = useState(false);
  const [position, setPosition] = useState(0);
  /* `null` tant que le navigateur n'a pas tranché : la durée annoncée prend le
     relais à l'affichage, mais on ne la confond pas avec une mesure. */
  const [duree, setDuree] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState(1);
  const [charge, setCharge] = useState(false);
  const [casse, setCasse] = useState(false);

  /* La reconstitution ne se tente qu'une fois : elle déplace la tête de lecture,
     et une seconde tentative pendant l'écoute la ferait sauter sous l'oreille. */
  const sonde = useRef(false);

  useEffect(() => {
    const element = audio.current;
    if (!element) return;

    const noter = (valeur: number) => {
      if (Number.isFinite(valeur) && valeur > 0) setDuree(valeur);
    };

    /**
     * La sonde : viser une position que le fichier n'atteindra jamais.
     *
     * Le navigateur y répond en parcourant le flux jusqu'à sa fin réelle, puis
     * publie la durée et cale la tête sur le dernier instant valide. On écoute
     * ce recalage pour revenir au début — sans quoi la lecture démarrerait sur
     * les dernières millisecondes.
     */
    const sonder = () => {
      if (sonde.current) return;
      sonde.current = true;

      const retour = () => {
        element.removeEventListener("timeupdate", retour);
        noter(element.duration);
        element.currentTime = 0;
        setPosition(0);
      };

      element.addEventListener("timeupdate", retour);
      try {
        element.currentTime = 1e101;
      } catch {
        /* Un navigateur qui refuse le déplacement laisse la durée annoncée
           tenir la barre : on n'aura pas mieux, et le son se joue quand même. */
        element.removeEventListener("timeupdate", retour);
      }
    };

    const surMeta = () => {
      setCharge(true);
      if (Number.isFinite(element.duration) && element.duration > 0) {
        noter(element.duration);
      } else {
        sonder();
      }
    };

    const surTemps = () => setPosition(element.currentTime);
    const surDuree = () => noter(element.duration);
    const surJoue = () => setEnLecture(true);
    const surPause = () => setEnLecture(false);
    const surErreur = () => setCasse(true);
    const surFin = () => {
      setEnLecture(false);
      setPosition(0);
      element.currentTime = 0;
    };

    const ecoutes = [
      ["loadedmetadata", surMeta],
      ["durationchange", surDuree],
      ["timeupdate", surTemps],
      ["play", surJoue],
      ["pause", surPause],
      ["ended", surFin],
      ["error", surErreur],
    ] as const;

    for (const [nom, main] of ecoutes) element.addEventListener(nom, main);

    /* Les métadonnées peuvent être déjà là quand l'effet s'exécute — le fichier
       sort du cache du navigateur, l'évènement est passé avant l'écoute. */
    if (element.readyState >= 1) surMeta();

    return () => {
      for (const [nom, main] of ecoutes) element.removeEventListener(nom, main);
    };
  }, [src]);

  /* Le débit se pose sur l'élément et non dans le rendu : `playbackRate` est une
     propriété, pas un attribut, et React ne la recopie pas. */
  useEffect(() => {
    if (audio.current) audio.current.playbackRate = vitesse;
  }, [vitesse]);

  const totale = duree ?? dureeAnnoncee ?? 0;
  /* La barre reste dans ses bornes même si la mesure dépasse l'annonce d'une
     fraction de seconde : un curseur au-delà du rail se dessine de travers. */
  const avance = totale > 0 ? Math.min(position, totale) : 0;

  function basculer() {
    const element = audio.current;
    if (!element) return;
    if (element.paused) {
      element.play().catch(() => setCasse(true));
    } else {
      element.pause();
    }
  }

  function deplacer(vers: number) {
    const element = audio.current;
    if (!element) return;
    const cible = Math.max(0, totale > 0 ? Math.min(vers, totale) : vers);
    try {
      element.currentTime = cible;
      setPosition(cible);
    } catch {
      /* Rien à dire : le déplacement échoue sur un flux que le navigateur n'a
         pas fini de lire, et il redeviendra possible quand il l'aura fait. */
    }
  }

  if (casse) {
    return (
      <div style={s("padding:14px 16px; border-radius:var(--r-bloc); background:var(--rouge-clair); color:var(--rouge-fonce); font-size:13.5px; line-height:1.55;")}>
        <strong>Ce navigateur ne sait pas lire cette note vocale.</strong>
        <br />
        Elle est enregistrée en WebM/Opus, que Safari ne décode pas toujours.
        Ouvre le dossier dans Chrome ou Firefox, ou{" "}
        <a href={telecharger} style={s("color:var(--rouge-fonce); font-weight:700; text-decoration:underline;")}>
          télécharge le fichier
        </a>{" "}
        pour l&apos;écouter hors du navigateur.
      </div>
    );
  }

  return (
    <div style={s("padding:14px; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bloc); background:var(--fond);")}>
      {/* L'élément ne porte pas `controls` : il n'est là que pour décoder. Il
          reste dans le document — un `Audio()` détaché ne se laisse pas
          inspecter par les outils du navigateur le jour où un fichier résiste. */}
      <audio ref={audio} src={src} preload="metadata" style={s("display:none;")} />

      <div style={s("display:flex; align-items:center; gap:12px;")}>
        <button
          type="button"
          onClick={basculer}
          aria-label={enLecture ? "Mettre en pause" : "Écouter la note vocale"}
          style={sx("width:46px; height:46px; flex:0 0 auto; border-radius:999px; display:flex; align-items:center; justify-content:center; cursor:pointer;", {
            background: enLecture ? "var(--noir)" : "var(--vert)",
            color: "#fff",
          })}
        >
          {enLecture ? (
            <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor" aria-hidden="true">
              <rect x="0" y="0" width="5" height="16" rx="1.5" />
              <rect x="9" y="0" width="5" height="16" rx="1.5" />
            </svg>
          ) : (
            /* Le triangle est décalé d'un pixel : optiquement, un triangle
               centré sur ses coordonnées paraît collé à gauche. */
            <svg width="15" height="16" viewBox="0 0 15 16" fill="currentColor" aria-hidden="true" style={s("margin-left:2px;")}>
              <path d="M1 1.4c0-1 1.1-1.7 2-1.2l10.4 6.1c.9.5.9 1.8 0 2.3L3 14.8c-.9.5-2-.1-2-1.2z" />
            </svg>
          )}
        </button>

        <div style={s("flex:1; min-width:0;")}>
          <input
            type="range"
            min={0}
            max={totale > 0 ? totale : 1}
            step={0.1}
            value={avance}
            disabled={totale <= 0}
            onChange={(e) => deplacer(Number(e.target.value))}
            aria-label="Position dans la note vocale"
            style={sx("width:100%; height:20px; cursor:pointer;", {
              accentColor: "var(--vert)",
            })}
          />
          <div style={s("display:flex; justify-content:space-between; align-items:baseline; gap:10px; margin-top:-2px; font-size:12.5px; color:var(--tertiaire);")}>
            <span style={s("font-family:ui-monospace,SFMono-Regular,Menlo,monospace;")}>
              {horloge(avance)} / {horloge(totale)}
            </span>
            {/* La provenance de la durée est dite : mesurée, ou seulement
                annoncée par le téléphone qui a enregistré. La nuance compte le
                jour où un dossier est versé à un dossier officiel. */}
            <span>
              {!charge
                ? "chargement…"
                : duree === null
                  ? "durée annoncée à l'envoi"
                  : null}
            </span>
          </div>
        </div>
      </div>

      <div style={s("display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:10px;")}>
        <button
          type="button"
          onClick={() => deplacer(position - SAUT)}
          style={s("min-height:32px; padding:0 11px; border-radius:var(--r-bouton); background:var(--carte); color:var(--noir); font-size:12.5px; font-weight:700; cursor:pointer;")}
        >
          ↺ {SAUT} s
        </button>
        <button
          type="button"
          onClick={() => deplacer(position + SAUT)}
          style={s("min-height:32px; padding:0 11px; border-radius:var(--r-bouton); background:var(--carte); color:var(--noir); font-size:12.5px; font-weight:700; cursor:pointer;")}
        >
          ↻ {SAUT} s
        </button>

        <span style={s("margin-left:4px; font-size:12px; color:var(--tertiaire);")}>
          Vitesse
        </span>
        {VITESSES.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setVitesse(v)}
            aria-pressed={vitesse === v}
            style={sx("min-height:32px; padding:0 10px; border-radius:var(--r-bouton); font-size:12.5px; font-weight:700; cursor:pointer;", {
              background: vitesse === v ? "var(--noir)" : "var(--carte)",
              color: vitesse === v ? "#fff" : "var(--texte-3)",
            })}
          >
            {v === 1 ? "1×" : `${v}×`.replace(".", ",")}
          </button>
        ))}

        <a
          href={telecharger}
          style={s("margin-left:auto; font-size:12.5px; font-weight:700; color:var(--vert-fonce);")}
        >
          Télécharger
        </a>
      </div>
    </div>
  );
}
