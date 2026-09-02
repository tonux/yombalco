"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { NoteVocaleChamp, type NoteVocale } from "@/components/signaler/note-vocale";
import { Photos, type PhotoChoisie } from "@/components/signaler/photos";
import { s, sx } from "@/lib/poc/style";
import {
  CHAMPS,
  ETAT_INITIAL,
  LIMITES,
  REGIONS,
  SECTEURS,
  type EtatSignalement,
} from "@/lib/signalement";

const LABEL =
  "display:block; margin-bottom:8px; font-size:12px; font-weight:700;" +
  " letter-spacing:.1em; text-transform:uppercase; color:var(--tertiaire);";

const CHAMP =
  "width:100%; min-height:52px; padding:0 15px; font-size:16px;" +
  " font-family:inherit; border:var(--trait) solid var(--desactive-fond);" +
  " border-radius:var(--r-bouton); background:var(--champ-fond);" +
  " color:var(--texte); outline:none;";

const CARTE =
  "background:var(--carte); border:var(--trait-fin) solid var(--bordure);" +
  " border-radius:var(--r-carte); padding:22px;";

const AIDE = "margin:0 0 16px; font-size:14px; line-height:1.55; color:var(--texte-3);";

function Section({
  numero,
  titre,
  aide,
  children,
}: {
  numero: number;
  titre: string;
  aide: string;
  children: ReactNode;
}) {
  return (
    <section style={s(CARTE)}>
      <div style={s("display:flex; align-items:baseline; gap:10px; margin-bottom:4px;")}>
        <span style={s("flex:0 0 auto; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:13px; font-weight:800; color:var(--vert);")}>
          {numero}
        </span>
        <h2 style={s("margin:0; font-size:20px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.02em;")}>
          {titre}
        </h2>
      </div>
      <p style={s(AIDE)}>{aide}</p>
      {children}
    </section>
  );
}

/** Le libellé d'un champ, avec sa mention de caractère facultatif. */
function Etiquette({
  pour,
  children,
  facultatif = false,
}: {
  pour: string;
  children: ReactNode;
  facultatif?: boolean;
}) {
  return (
    <label htmlFor={pour} style={s(LABEL)}>
      {children}
      {facultatif && (
        <span style={s("margin-left:7px; font-weight:600; letter-spacing:0; text-transform:none; color:var(--gris-clair);")}>
          facultatif
        </span>
      )}
    </label>
  );
}

export function Formulaire() {
  const [produit, setProduit] = useState("");
  const [secteur, setSecteur] = useState("");
  const [marque, setMarque] = useState("");
  const [anonyme, setAnonyme] = useState(false);
  const [region, setRegion] = useState("");
  const [commune, setCommune] = useState("");
  const [contact, setContact] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<PhotoChoisie[]>([]);
  const [note, setNote] = useState<NoteVocale | null>(null);
  const [accepte, setAccepte] = useState(false);
  const [etat, setEtat] = useState<EtatSignalement>(ETAT_INITIAL);

  const enCours = etat.statut === "envoi";

  function recommencer() {
    for (const photo of photos) URL.revokeObjectURL(photo.apercu);
    if (note) URL.revokeObjectURL(note.ecoute);
    setProduit("");
    setSecteur("");
    setMarque("");
    setAnonyme(false);
    setRegion("");
    setCommune("");
    setContact("");
    setDescription("");
    setPhotos([]);
    setNote(null);
    setAccepte(false);
    setEtat(ETAT_INITIAL);
  }

  async function envoyer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (enCours) return;

    const nom = produit.trim();
    if (nom.length < 2) {
      setEtat({ statut: "invalide", message: "Indique le produit ou le service concerné." });
      return;
    }
    /* La même règle que la route : le nom seul ne documente rien. Elle est
       rappelée ici pour éviter un aller-retour réseau, pas pour la garantir —
       c'est le serveur qui tranche. */
    if (!description.trim() && !note && !photos.length) {
      setEtat({
        statut: "invalide",
        message: "Ajoute au moins une photo, une description ou une note vocale.",
      });
      return;
    }
    if (!accepte) {
      setEtat({
        statut: "invalide",
        message: "Il reste à accepter que ton signalement soit documenté et transmis.",
      });
      return;
    }

    /* Le poids est vérifié ici, avant la montée. Au-delà du budget, la requête
       est coupée par l'hébergeur avant d'atteindre notre route : le signalant
       verrait un échec sans cause après avoir attendu, et il échouerait de la
       même façon à chaque nouvelle tentative. Autant le dire tout de suite, et
       nommer ce qu'il y a à retirer. */
    const pesant =
      photos.reduce((somme, p) => somme + p.fichier.size, 0) +
      (note?.fichier.size ?? 0);
    if (pesant > LIMITES.ENVOI_OCTETS_MAX) {
      const mo = (o: number) => `${(o / 1024 / 1024).toFixed(1)} Mo`;
      setEtat({
        statut: "invalide",
        message:
          `Les pièces jointes pèsent ${mo(pesant)}, au-delà des ${mo(LIMITES.ENVOI_OCTETS_MAX)} ` +
          `que l'envoi accepte. ${
            photos.length > 1
              ? "Retire une photo"
              : note
                ? "Refais une note vocale plus courte"
                : "Reprends la photo"
          } et renvoie — rien n'est perdu.`,
      });
      return;
    }

    setEtat({ statut: "envoi" });

    const corps = new FormData();
    corps.set(CHAMPS.produit, nom);
    corps.set(CHAMPS.secteur, secteur);
    corps.set(CHAMPS.marque, marque.trim());
    corps.set(CHAMPS.anonyme, String(anonyme));
    corps.set(CHAMPS.description, description.trim());
    /* Rien de la localité ni du contact ne part quand l'anonymat est demandé,
       même si les champs avaient été remplis avant que la case soit cochée. */
    if (!anonyme) {
      corps.set(CHAMPS.region, region);
      corps.set(CHAMPS.commune, commune.trim());
      corps.set(CHAMPS.contact, contact.trim());
    }
    for (const photo of photos) corps.append(CHAMPS.photos, photo.fichier);
    if (note) {
      corps.set(CHAMPS.audio, note.fichier);
      corps.set(CHAMPS.audioDuree, String(note.secondes));
    }

    try {
      const reponse = await fetch("/api/signalement", {
        method: "POST",
        body: corps,
      });
      const donnees = await reponse.json().catch(() => null);

      if (reponse.ok && donnees?.statut === "ok") {
        setEtat({ statut: "ok", reference: String(donnees.reference) });
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      setEtat({
        statut: donnees?.statut === "invalide" ? "invalide" : "erreur",
        message:
          donnees?.message ??
          "L'envoi a échoué. Réessaie dans un moment ; tes saisies sont encore à l'écran.",
      });
    } catch {
      // Réseau coupé, envoi interrompu : la saisie reste, rien n'est perdu.
      setEtat({
        statut: "erreur",
        message:
          "Connexion perdue pendant l'envoi. Vérifie ton réseau et renvoie — rien n'a été enregistré.",
      });
    }
  }

  /* ------------------------------------------------------------ reçu */

  if (etat.statut === "ok") {
    return (
      <div style={s(CARTE + " animation:jp-monte .6s cubic-bezier(.16,1,.3,1) both; text-align:center;")}>
        <div style={s("width:56px; height:56px; margin:4px auto 16px; border-radius:999px; background:var(--vert-tres-clair); border:var(--trait) solid var(--vert-bordure); color:var(--vert); display:flex; align-items:center; justify-content:center; font-size:26px; font-weight:800;")}>
          ✓
        </div>
        <h2 style={s("margin:0 0 10px; font-size:24px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.02em;")}>
          Signalement reçu
        </h2>
        <p style={s("margin:0 auto 20px; max-width:440px; font-size:15px; line-height:1.6; color:var(--texte-2);")}>
          Il va être vérifié, documenté, puis transmis à l&apos;autorité
          compétente. Rien n&apos;est publié automatiquement, et ton contact
          n&apos;est jamais rendu public.
        </p>

        <div style={s("border:var(--trait) solid var(--noir); border-radius:var(--r-bloc); padding:16px; background:var(--jaune-clair);")}>
          <div style={s("font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--jaune-texte);")}>
            Ta référence
          </div>
          <div style={s("margin-top:8px; font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:27px; font-weight:700; letter-spacing:.04em; color:var(--noir);")}>
            {etat.reference}
          </div>
          <p style={s("margin:10px 0 0; font-size:13px; line-height:1.55; color:var(--texte-2);")}>
            Note-la : c&apos;est le seul moyen de suivre ce dossier, y compris
            si tu as signalé anonymement. Elle n&apos;est donnée qu&apos;une
            fois et ne peut pas être retrouvée.
          </p>
        </div>

        <a
          href="/suivi"
          style={s("display:flex; align-items:center; justify-content:center; min-height:54px; margin-top:14px; border:var(--trait) solid var(--noir); border-radius:var(--r-bouton); background:var(--carte); color:var(--noir); font-size:15px; font-weight:700; text-decoration:none;")}
        >
          Suivre l&apos;avancement avec cette référence
        </a>

        <div style={s("display:flex; gap:10px; margin-top:10px; flex-wrap:wrap;")}>
          <button
            type="button"
            onClick={recommencer}
            style={s("flex:1; min-width:190px; min-height:54px; border-radius:var(--r-bouton); background:var(--noir); color:#fff; font-size:15px; font-weight:700; cursor:pointer;")}
          >
            Signaler autre chose
          </button>
          <a
            href="/"
            style={s("flex:1; min-width:190px; min-height:54px; display:flex; align-items:center; justify-content:center; border:var(--trait) solid var(--noir); border-radius:var(--r-bouton); background:var(--carte); color:var(--noir); font-size:15px; font-weight:700; text-decoration:none;")}
          >
            Revenir à l&apos;accueil
          </a>
        </div>
      </div>
    );
  }

  /* ----------------------------------------------------- le formulaire */

  const ton =
    etat.statut === "invalide"
      ? { bg: "var(--jaune-clair)", bord: "var(--jaune-bordure)", txt: "var(--jaune-texte)" }
      : { bg: "var(--rouge-clair)", bord: "var(--rouge-bordure)", txt: "var(--rouge-fonce)" };

  return (
    <form
      onSubmit={envoyer}
      noValidate
      style={s("display:flex; flex-direction:column; gap:16px;")}
    >
      {/* Leurre à robots : invisible et hors du parcours au clavier. */}
      <input
        type="text"
        name={CHAMPS.leurre}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={s("position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; border:0;")}
      />

      <Section
        numero={1}
        titre="Qu'est-ce que tu signales ?"
        aide="Un produit, une marchandise, un service. Aucun secteur n'est exclu : commerce, transport, santé, énergie, télécoms, administration — privé comme public."
      >
        <Etiquette pour="produit">Produit ou service</Etiquette>
        <input
          id="produit"
          value={produit}
          onChange={(e) => setProduit(e.target.value)}
          maxLength={LIMITES.PRODUIT_MAX}
          placeholder="Sac de riz 50 kg, bonbonne de gaz, course en taxi…"
          autoComplete="off"
          required
          style={s(CHAMP)}
        />

        <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:14px; margin-top:18px;")}>
          <div>
            <Etiquette pour="secteur" facultatif>Secteur</Etiquette>
            <select
              id="secteur"
              value={secteur}
              onChange={(e) => setSecteur(e.target.value)}
              style={s(CHAMP + " appearance:auto; padding-right:10px;")}
            >
              <option value="">— non précisé —</option>
              {SECTEURS.map((nom) => (
                <option key={nom} value={nom}>{nom}</option>
              ))}
            </select>
          </div>
          <div>
            <Etiquette pour="marque" facultatif>Marque, enseigne ou service</Etiquette>
            <input
              id="marque"
              value={marque}
              onChange={(e) => setMarque(e.target.value)}
              maxLength={LIMITES.MARQUE_MAX}
              placeholder="Nom de l'entreprise ou du guichet"
              autoComplete="off"
              style={s(CHAMP)}
            />
          </div>
        </div>
      </Section>

      <Section
        numero={2}
        titre="Où, et sous quel nom ?"
        aide="La localité sert à recouper les signalements entre eux. Rien ne t'oblige à la donner : l'anonymat n'enlève aucune valeur à ce que tu documentes."
      >
        <button
          type="button"
          onClick={() => setAnonyme(!anonyme)}
          className="poc-ligne"
          aria-pressed={anonyme}
          style={sx("display:flex; align-items:flex-start; gap:12px; text-align:left; width:100%; padding:14px; border-radius:var(--r-bouton); cursor:pointer; color:var(--noir); margin-bottom:16px;", {
            border: `var(--trait-fin) solid ${anonyme ? "var(--vert-bordure)" : "var(--bordure)"}`,
            background: anonyme ? "var(--vert-tres-clair)" : "var(--champ-fond)",
          })}
        >
          <span
            aria-hidden="true"
            style={sx("flex:0 0 22px; height:22px; border-radius:var(--r-pastille); color:#fff; font-size:14px; font-weight:800; display:flex; align-items:center; justify-content:center; line-height:1;", {
              border: `var(--trait-fin) solid ${anonyme ? "var(--vert)" : "var(--gris-clair)"}`,
              background: anonyme ? "var(--vert)" : "transparent",
            })}
          >
            {anonyme ? "✓" : ""}
          </span>
          <span>
            <span style={s("display:block; font-size:15px; font-weight:700;")}>
              Je préfère rester anonyme
            </span>
            <span style={s("display:block; margin-top:3px; font-size:13px; line-height:1.5; color:var(--texte-3);")}>
              Ni localité, ni contact : rien de tout cela n&apos;est enregistré.
              Nous ne pourrons pas te recontacter pour un complément.
            </span>
          </span>
        </button>

        {!anonyme && (
          <>
            <div style={s("display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:14px;")}>
              <div>
                <Etiquette pour="region" facultatif>Région</Etiquette>
                <select
                  id="region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  style={s(CHAMP + " appearance:auto; padding-right:10px;")}
                >
                  <option value="">— non précisée —</option>
                  {REGIONS.map((nom) => (
                    <option key={nom} value={nom}>{nom}</option>
                  ))}
                </select>
              </div>
              <div>
                <Etiquette pour="commune" facultatif>Commune ou quartier</Etiquette>
                <input
                  id="commune"
                  value={commune}
                  onChange={(e) => setCommune(e.target.value)}
                  maxLength={LIMITES.COMMUNE_MAX}
                  placeholder="Guédiawaye, Médina Baye…"
                  autoComplete="off"
                  style={s(CHAMP)}
                />
              </div>
            </div>

            <div style={s("margin-top:16px;")}>
              <Etiquette pour="contact" facultatif>Ton contact</Etiquette>
              <input
                id="contact"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                maxLength={LIMITES.CONTACT_MAX}
                placeholder="Téléphone ou e-mail"
                autoComplete="off"
                style={s(CHAMP)}
              />
              <p style={s("margin:8px 0 0; font-size:12.5px; line-height:1.55; color:var(--tertiaire);")}>
                Utile si un détail manque au dossier. Jamais publié, jamais
                utilisé pour autre chose que ce signalement.
              </p>
            </div>
          </>
        )}
      </Section>

      <Section
        numero={3}
        titre="Les preuves"
        aide="Une photo vaut un dossier. Étiquette de prix, rayon, facture, ticket, affichage officiel : ce qui permet à un tiers de constater le fait sans te croire sur parole."
      >
        <Photos photos={photos} onChange={setPhotos} />
      </Section>

      <Section
        numero={4}
        titre="Ce que tu as constaté"
        aide="Les faits : ce qui s'est passé, quand, à quel prix, ce qui a changé. Écris-le, ou dis-le — l'un ou l'autre suffit."
      >
        <Etiquette pour="description" facultatif>Description écrite</Etiquette>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={LIMITES.DESCRIPTION_MAX}
          placeholder="Le prix affiché, le prix payé, la date, le lieu, ce qui a changé…"
          style={s("width:100%; min-height:120px; padding:13px 15px; font-size:16px; font-family:inherit; line-height:1.55; border:var(--trait) solid var(--desactive-fond); border-radius:var(--r-bouton); background:var(--champ-fond); color:var(--texte); resize:vertical; outline:none;")}
        />

        <div style={s("display:flex; align-items:center; gap:12px; margin:20px 0 14px;")}>
          <span style={s("flex:1; height:1px; background:var(--bordure);")} />
          <span style={s("font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--gris-clair);")}>
            ou
          </span>
          <span style={s("flex:1; height:1px; background:var(--bordure);")} />
        </div>

        <NoteVocaleChamp note={note} onChange={setNote} />
      </Section>

      <div style={s(CARTE)}>
        <button
          type="button"
          onClick={() => setAccepte(!accepte)}
          className="poc-ligne"
          aria-pressed={accepte}
          style={sx("display:flex; align-items:flex-start; gap:12px; text-align:left; width:100%; padding:14px; border-radius:var(--r-bouton); cursor:pointer; color:var(--noir);", {
            border: `var(--trait-fin) solid ${accepte ? "var(--vert-bordure)" : "var(--bordure)"}`,
            background: accepte ? "var(--vert-tres-clair)" : "var(--champ-fond)",
          })}
        >
          <span
            aria-hidden="true"
            style={sx("flex:0 0 22px; height:22px; border-radius:var(--r-pastille); color:#fff; font-size:14px; font-weight:800; display:flex; align-items:center; justify-content:center; line-height:1;", {
              border: `var(--trait-fin) solid ${accepte ? "var(--vert)" : "var(--gris-clair)"}`,
              background: accepte ? "var(--vert)" : "transparent",
            })}
          >
            {accepte ? "✓" : ""}
          </span>
          <span style={s("font-size:13.5px; line-height:1.55; color:var(--texte-2);")}>
            J&apos;accepte que ce signalement soit collecté, vérifié, documenté
            et <strong>transmis à l&apos;autorité compétente</strong>. Ce que
            j&apos;écris est factuel et je n&apos;accuse personne sans preuve.
          </span>
        </button>

        {/* Les liens vivent hors du bouton et non dedans : un lien imbriqué
            dans un bouton n'est pas du HTML valide, et le clic destiné à lire
            les conditions cocherait la case au lieu de les ouvrir. Ils ouvrent
            un onglet pour ne pas faire perdre la saisie en cours. */}
        <p style={s("margin:10px 0 0; font-size:12.5px; line-height:1.55; color:var(--tertiaire);")}>
          En envoyant, tu acceptes les{" "}
          <a href="/cgu" target="_blank" rel="noopener noreferrer" style={s("color:var(--vert); font-weight:600;")}>
            conditions d&apos;utilisation
          </a>{" "}
          et tu as pris connaissance de la{" "}
          <a href="/confidentialite" target="_blank" rel="noopener noreferrer" style={s("color:var(--vert); font-weight:600;")}>
            politique de confidentialité
          </a>
          .
        </p>

        <button
          type="submit"
          disabled={enCours}
          style={sx("width:100%; min-height:58px; margin-top:14px; border-radius:var(--r-bouton); font-size:16px; font-weight:700;", {
            background: enCours ? "var(--bordure-claire)" : "var(--vert)",
            color: enCours ? "var(--desactive-texte)" : "#fff",
            cursor: enCours ? "wait" : "pointer",
          })}
        >
          {enCours ? "Envoi en cours…" : "Envoyer mon signalement"}
        </button>

        {/* Le retour d'envoi prend la place qu'il faut, sous le bouton et non
            au-dessus : c'est là que le regard revient après avoir cliqué. */}
        {(etat.statut === "invalide" || etat.statut === "erreur") && (
          <p
            role="alert"
            style={sx("margin:12px 0 0; padding:12px 14px; border-radius:var(--r-bloc); font-size:14px; line-height:1.55;", {
              background: ton.bg,
              border: `1px solid ${ton.bord}`,
              color: ton.txt,
            })}
          >
            {etat.message}
          </p>
        )}

        {enCours && photos.length > 0 && (
          <p style={s("margin:12px 0 0; font-size:12.5px; color:var(--tertiaire); text-align:center;")}>
            Envoi des pièces jointes — ne ferme pas cette page.
          </p>
        )}
      </div>
    </form>
  );
}
