"use client";

import { useState, type FormEvent } from "react";
import { s, sx } from "@/lib/poc/style";
import {
  ETAPES,
  SUIVI_INITIAL,
  jour,
  marqueAvancement,
  normaliser,
  type Avancement,
  type EtatSuivi,
} from "@/lib/suivi";

const CARTE =
  "background:var(--carte); border:var(--trait-fin) solid var(--bordure);" +
  " border-radius:var(--r-carte); padding:22px;";

const LABEL =
  "display:block; margin-bottom:8px; font-size:12px; font-weight:700;" +
  " letter-spacing:.1em; text-transform:uppercase; color:var(--tertiaire);";

/**
 * La barre des quatre temps.
 *
 * Elle ne s'affiche que sur le chemin ordinaire. Un dossier classé ou non
 * retenu n'a pas reculé : le montrer à un rang inférieur laisserait croire à
 * une régression, alors que c'est une sortie de parcours.
 */
function Chemin({ etape }: { etape: number }) {
  return (
    <div style={s("margin-top:20px;")}>
      <div style={s("display:flex; gap:5px;")}>
        {ETAPES.map((temps) => (
          <div
            key={temps.valeur}
            style={sx("flex:1; height:6px; border-radius:999px;", {
              background:
                temps.etape! <= etape ? "var(--vert)" : "var(--bordure-claire)",
            })}
          />
        ))}
      </div>
      <div style={s("display:flex; gap:5px; margin-top:8px;")}>
        {ETAPES.map((temps) => (
          <span
            key={temps.valeur}
            style={sx("flex:1; font-size:10.5px; line-height:1.3; text-align:left;", {
              color:
                temps.etape! <= etape ? "var(--texte-2)" : "var(--gris-clair)",
              fontWeight: temps.etape === etape ? 700 : 500,
            })}
          >
            {temps.libelle}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Une ligne de fiche : l'intitulé à gauche, la valeur à droite. */
function Ligne({ intitule, valeur }: { intitule: string; valeur: string }) {
  return (
    <div style={s("display:flex; gap:14px; justify-content:space-between; align-items:baseline; padding:9px 0; border-top:1px solid var(--bordure-claire); font-size:13.5px;")}>
      <span style={s("color:var(--tertiaire); flex:0 0 auto;")}>{intitule}</span>
      <span style={s("color:var(--texte-2); font-weight:600; text-align:right;")}>
        {valeur}
      </span>
    </div>
  );
}

function Dossier({ dossier }: { dossier: Avancement }) {
  const marque = marqueAvancement(dossier.statut);
  const depose = jour(dossier.depose);
  const maj = jour(dossier.maj);
  const transmission = jour(dossier.dateTransmission);

  return (
    <div style={s(CARTE + " animation:jp-monte .6s cubic-bezier(.16,1,.3,1) both;")}>
      <div style={s("font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:19px; font-weight:700; letter-spacing:.04em; color:var(--noir);")}>
        {dossier.reference}
      </div>
      {dossier.produit && (
        <p style={s("margin:6px 0 0; font-size:14px; line-height:1.5; color:var(--texte-3);")}>
          {dossier.produit}
        </p>
      )}

      <div
        style={sx("display:inline-block; margin-top:16px; padding:8px 15px; border-radius:999px; font-size:13px; font-weight:700;", {
          background: marque.fond,
          color: marque.encre,
        })}
      >
        {marque.libelle}
      </div>

      {marque.etape !== null && <Chemin etape={marque.etape} />}

      <p style={s("margin:18px 0 0; font-size:15px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
        {marque.dit}
      </p>

      <div style={s("margin-top:18px;")}>
        {depose && <Ligne intitule="Déposé le" valeur={depose} />}
        {/* La dernière mise à jour n'est montrée que si elle dit quelque chose :
            égale au dépôt, elle ferait passer un dossier intact pour un dossier
            suivi. */}
        {maj && maj !== depose && <Ligne intitule="Dernière mise à jour" valeur={maj} />}
        {dossier.transmisA && <Ligne intitule="Transmis à" valeur={dossier.transmisA} />}
        {transmission && <Ligne intitule="Date de transmission" valeur={transmission} />}
      </div>
    </div>
  );
}

export function Recherche() {
  const [saisie, setSaisie] = useState("");
  const [etat, setEtat] = useState<EtatSuivi>(SUIVI_INITIAL);

  const enCours = etat.statut === "recherche";

  async function chercher(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (enCours) return;

    /* Le format est vérifié ici aussi, mais pour épargner un aller-retour, pas
       pour garantir quoi que ce soit : c'est le serveur qui tranche. */
    const reference = normaliser(saisie);
    if (!reference) {
      setEtat({
        statut: "invalide",
        message:
          "Cette référence n'a pas la bonne forme. Elle s'écrit SG- puis huit caractères, sans les lettres I, L, O, U ni les chiffres 0 et 1.",
      });
      return;
    }

    setEtat({ statut: "recherche" });

    try {
      const reponse = await fetch("/api/suivi", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reference }),
      });
      const donnees = await reponse.json().catch(() => null);

      if (reponse.ok && donnees?.statut === "trouve") {
        setEtat({ statut: "trouve", dossier: donnees.dossier as Avancement });
        return;
      }

      setEtat({
        statut:
          donnees?.statut === "introuvable"
            ? "introuvable"
            : donnees?.statut === "invalide"
              ? "invalide"
              : "erreur",
        message:
          donnees?.message ??
          "La recherche a échoué. Réessaie dans un moment.",
      });
    } catch {
      setEtat({
        statut: "erreur",
        message:
          "Connexion perdue pendant la recherche. Vérifie ton réseau et réessaie.",
      });
    }
  }

  if (etat.statut === "trouve") {
    return (
      <div style={s("display:flex; flex-direction:column; gap:14px;")}>
        <Dossier dossier={etat.dossier} />
        <button
          type="button"
          onClick={() => {
            setSaisie("");
            setEtat(SUIVI_INITIAL);
          }}
          style={s("min-height:52px; border:var(--trait) solid var(--noir); border-radius:var(--r-bouton); background:var(--carte); color:var(--noir); font-size:15px; font-weight:700; cursor:pointer;")}
        >
          Chercher une autre référence
        </button>
      </div>
    );
  }

  const ton =
    etat.statut === "invalide" || etat.statut === "introuvable"
      ? { bg: "var(--jaune-clair)", bord: "var(--jaune-bordure)", txt: "var(--jaune-texte)" }
      : { bg: "var(--rouge-clair)", bord: "var(--rouge-bordure)", txt: "var(--rouge-fonce)" };

  return (
    <form onSubmit={chercher} style={s(CARTE)}>
      <label htmlFor="reference" style={s(LABEL)}>
        Ta référence
      </label>
      <input
        id="reference"
        name="reference"
        value={saisie}
        onChange={(e) => setSaisie(e.target.value)}
        placeholder="SG-XXXX-XXXX"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        /* `inputMode` reste au texte : la référence mêle chiffres et lettres,
           un pavé numérique obligerait à basculer de clavier à chaque
           caractère. */
        style={s("width:100%; min-height:52px; padding:0 15px; font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:18px; letter-spacing:.06em; text-transform:uppercase; border:var(--trait) solid var(--desactive-fond); border-radius:var(--r-bouton); background:var(--champ-fond); color:var(--texte); outline:none;")}
      />

      <p style={s("margin:10px 0 0; font-size:13px; line-height:1.55; color:var(--tertiaire);")}>
        Les tirets et la casse n&apos;ont pas d&apos;importance. Cinq recherches
        par quart d&apos;heure : c&apos;est ce qui empêche qu&apos;on essaie des
        références au hasard pour lire les dossiers des autres.
      </p>

      {etat.statut !== "vide" && etat.statut !== "recherche" && (
        <p
          role="status"
          style={sx("margin:14px 0 0; padding:12px 14px; border-radius:var(--r-bloc); font-size:14px; line-height:1.55;", {
            background: ton.bg,
            border: `var(--trait-fin) solid ${ton.bord}`,
            color: ton.txt,
          })}
        >
          {etat.message}
        </p>
      )}

      <button
        type="submit"
        disabled={enCours}
        style={sx("width:100%; min-height:54px; margin-top:16px; border-radius:var(--r-bouton); font-size:16px; font-weight:700;", {
          background: enCours ? "var(--bordure-claire)" : "var(--vert)",
          color: enCours ? "var(--desactive-texte)" : "#fff",
          cursor: enCours ? "wait" : "pointer",
        })}
      >
        {enCours ? "Recherche…" : "Voir l'avancement"}
      </button>
    </form>
  );
}
