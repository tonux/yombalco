"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { chargerSignalements, enregistrerSignalement } from "@/app/yombal-admin/actions";
import {
  marqueStatut,
  SANS_SECTEUR,
  statutDe,
  STATUTS,
  type PageSignalements,
  type Signalement,
  type Statut,
} from "@/lib/admin/etats";
import { duree } from "@/lib/signalement";
import { s, sx } from "@/lib/poc/style";
import { CARTE } from "@/components/admin/style";
import { Lecteur } from "@/components/admin/lecteur";
import { ParSecteur } from "@/components/admin/par-secteur";
/* Les pièces ne sortent jamais du CMS en direct : elles passent par la route
   de relais, qui vérifie la session avant d'aller les chercher. Son adresse
   suit celle du backoffice, tenue en un seul endroit. */
import { piece } from "@/lib/admin/chemin";

const CHAMP =
  "width:100%; padding:11px 13px; font-size:14.5px; font-family:inherit;" +
  " border:var(--trait) solid var(--desactive-fond); border-radius:var(--r-bouton);" +
  " background:var(--champ-fond); color:var(--texte); outline:none;";

const MONO = "font-family:ui-monospace,SFMono-Regular,Menlo,monospace;";

const ETIQUETTE =
  "display:block; margin-bottom:5px; font-size:12px; font-weight:700;" +
  " letter-spacing:.04em; text-transform:uppercase; color:var(--tertiaire);";

const bouton = (couleur: string, actif: boolean) =>
  sx("min-height:44px; padding:0 20px; border-radius:var(--r-bouton); font-size:14.5px; font-weight:700;", {
    background: actif ? couleur : "var(--bordure-claire)",
    color: actif ? "#fff" : "var(--desactive-texte)",
    cursor: actif ? "pointer" : "not-allowed",
  });

const boutonPale = (actif: boolean) =>
  sx("min-height:38px; padding:0 15px; border-radius:var(--r-bouton); font-size:13.5px; font-weight:700; background:var(--carte);", {
    color: actif ? "var(--noir)" : "var(--desactive-texte)",
    cursor: actif ? "pointer" : "not-allowed",
  });

/**
 * Toutes les dates de cette page sont lues à l'heure de Dakar.
 *
 * Deux raisons, et la seconde est la plus contraignante. D'abord le sens : un
 * signalement est déposé au Sénégal et transmis à une autorité sénégalaise ;
 * l'heure qui fait foi dans le dossier est celle de Dakar, pas celle du
 * navigateur de qui l'instruit. Ensuite le rendu : ces lignes sont produites
 * une première fois sur le serveur, une seconde fois dans le navigateur, et
 * les deux doivent écrire exactement les mêmes caractères. Une heure locale
 * ferait diverger un serveur en UTC d'un opérateur à Paris.
 *
 * Dakar est à UTC+0 toute l'année, sans heure d'été : les accesseurs UTC
 * donnent donc l'heure de Dakar telle quelle, sans table de fuseaux.
 */
const deux = (n: number) => String(n).padStart(2, "0");

/* Écrits à la main plutôt que tirés d'`Intl` : la bibliothèque de dates de
   Node et celle du navigateur ne sont pas de la même version, et les
   séparateurs qu'elles insèrent diffèrent (« 2 sept. 2026, 08:48 » ici,
   « 2 sept. 2026 à 08:48 » là) — deux rendus différents pour le même instant,
   et React refuse l'hydratation. */
const MOIS = [
  "janv.", "févr.", "mars", "avr.", "mai", "juin",
  "juil.", "août", "sept.", "oct.", "nov.", "déc.",
];

/** « 2 sept. 2026, 08:48 » — une date de dépôt se lit d'un coup d'œil. */
function quand(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return (
    `${date.getUTCDate()} ${MOIS[date.getUTCMonth()]} ${date.getUTCFullYear()}, ` +
    `${deux(date.getUTCHours())}:${deux(date.getUTCMinutes())}`
  );
}

/**
 * L'ISO du CMS remis dans la forme qu'attend un `datetime-local`, à l'heure de
 * Dakar. `horodatage`, côté action, relit ce même champ dans le même fuseau :
 * une date de transmission saisie à 14:30 doit ressortir à 14:30.
 */
function pourChamp(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return (
    `${date.getUTCFullYear()}-${deux(date.getUTCMonth() + 1)}-${deux(date.getUTCDate())}` +
    `T${deux(date.getUTCHours())}:${deux(date.getUTCMinutes())}`
  );
}

function Pastille({ statut }: { statut: string | null }) {
  const marque = marqueStatut(statut);
  return (
    <span
      style={sx("display:inline-block; padding:3px 10px; border-radius:999px; font-size:11.5px; font-weight:700; white-space:nowrap;", {
        background: marque.fond,
        color: marque.encre,
      })}
    >
      {marque.libelle}
    </span>
  );
}

/* --------------------------------------------------------------------------
   La file de traitement
   -------------------------------------------------------------------------- */

export function Signalements({ debut }: { debut: PageSignalements }) {
  const [etat, setEtat] = useState(debut);
  const [statut, setStatut] = useState<string | null>(null);
  const [secteur, setSecteur] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");
  const [numero, setNumero] = useState(1);
  const [ouvertId, setOuvertId] = useState<string | null>(null);
  const [enCours, lancer] = useTransition();

  /* La première page vient du serveur avec le reste de la console : la
     redemander au montage la ferait clignoter et doublerait l'appel au CMS. */
  const premier = useRef(true);

  useEffect(() => {
    if (premier.current) {
      premier.current = false;
      return;
    }
    /* Un délai court sur la recherche : sans lui, « riz » part en trois
       requêtes dont deux sont déjà périmées quand elles reviennent. */
    const minuteur = setTimeout(() => {
      lancer(async () => {
        setEtat(
          await chargerSignalements({ statut, secteur, recherche, page: numero }),
        );
      });
    }, 260);
    return () => clearTimeout(minuteur);
  }, [statut, secteur, recherche, numero]);

  /* Le dossier ouvert est retenu par son identifiant et non par sa copie : la
     ligne affichée reste ainsi celle de la liste, et se met à jour d'elle-même
     quand l'enregistrement renvoie la version du CMS. */
  const ouvert = etat.lignes.find((l) => l.id === ouvertId) ?? null;

  function filtrer(prochain: string | null) {
    setStatut(prochain);
    setNumero(1);
  }

  function filtrerSecteur(prochain: string | null) {
    setSecteur(prochain);
    setNumero(1);
  }

  /**
   * Remplace une ligne après enregistrement, et déplace les compteurs.
   *
   * Un dossier qui change de statut change d'onglet, et change de segment dans
   * la barre de son secteur : les deux agrégats sont bougés à la main plutôt que
   * relus au CMS, pour que l'écran suive l'enregistrement sans recharger la
   * page qu'on est en train de lire.
   */
  function remplacer(avant: Signalement, apres: Signalement) {
    setEtat((precedent) => {
      const ancien = statutDe(avant.statut);
      const neuf = statutDe(apres.statut);
      if (ancien === neuf) {
        return {
          ...precedent,
          lignes: precedent.lignes.map((l) => (l.id === apres.id ? apres : l)),
        };
      }

      const compteurs = { ...precedent.compteurs };
      compteurs[ancien] = Math.max(0, (compteurs[ancien] ?? 1) - 1);
      compteurs[neuf] = (compteurs[neuf] ?? 0) + 1;

      /* Le secteur, lui, ne bouge pas : le backoffice n'écrit que le suivi. */
      const cle = apres.secteur?.trim() || null;
      const secteurs = precedent.secteurs.map((c) => {
        if (c.secteur !== cle) return c;
        const parStatut = { ...c.parStatut };
        parStatut[ancien] = Math.max(0, (parStatut[ancien] ?? 1) - 1);
        parStatut[neuf] = (parStatut[neuf] ?? 0) + 1;
        return { ...c, parStatut };
      });

      return {
        ...precedent,
        compteurs,
        secteurs,
        lignes: precedent.lignes.map((l) => (l.id === apres.id ? apres : l)),
      };
    });
  }

  const total = Object.values(etat.compteurs).reduce((a, b) => a + b, 0);

  /* Le titre et l'explication de la file sont portés par la page, pas par ce
     composant : les répéter ici ferait deux en-têtes l'un sur l'autre. */
  return (
    <>
      {/* Le bandeau des secteurs se lit avant la file : il dit sur quoi porte la
          charge de travail, et sert de filtre pour y entrer. */}
      <ParSecteur
        secteurs={etat.secteurs}
        choisi={secteur}
        choisir={filtrerSecteur}
      />

      <section style={s(CARTE)}>
        {/* Onglets de statut. Le compteur est celui de toute la base, pas celui
            de la page affichée : c'est la charge de travail qu'on vient voir. */}
        <div style={s("display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;")}>
          <Onglet
            libelle="Tous"
            nombre={total}
            actif={statut === null}
            onClick={() => filtrer(null)}
          />
          {STATUTS.map((m) => (
            <Onglet
              key={m.valeur}
              libelle={m.libelle}
              nombre={etat.compteurs[m.valeur] ?? 0}
              actif={statut === m.valeur}
              onClick={() => filtrer(m.valeur)}
            />
          ))}
        </div>

        {/* Le secteur choisi plus haut se rappelle ici, avec de quoi le retirer :
            la carte sélectionnée sort du champ dès qu'on descend dans la file, et
            une liste filtrée sans qu'on voie par quoi est un piège. */}
        {secteur !== null && (
          <div style={s("display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:12px;")}>
            <span style={s("font-size:12.5px; color:var(--tertiaire);")}>Secteur :</span>
            <button
              type="button"
              onClick={() => filtrerSecteur(null)}
              title="Retirer le filtre de secteur"
              style={s("display:inline-flex; align-items:center; gap:8px; min-height:30px; padding:0 12px; border-radius:999px; font-size:12.5px; font-weight:700; background:var(--vert-tres-clair); color:var(--vert-fonce); cursor:pointer;")}
            >
              {secteur === SANS_SECTEUR ? "sans secteur" : secteur}
              <span aria-hidden="true" style={s("font-size:14px; line-height:1;")}>
                ×
              </span>
            </button>
          </div>
        )}

        <div style={s("display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-bottom:16px;")}>
          <input
            value={recherche}
            onChange={(e) => {
              setRecherche(e.target.value);
              setNumero(1);
            }}
            placeholder="Référence, produit, marque, commune, récit…"
            style={s(CHAMP + " flex:1; min-width:220px;")}
          />
          <span style={s("font-size:13px; color:var(--tertiaire);")}>
            {enCours
              ? "Chargement…"
              : `${etat.total.toLocaleString("fr-FR")} dossier${etat.total > 1 ? "s" : ""}`}
          </span>
        </div>

        {etat.erreur && (
          <p
            role="status"
            style={s("margin:0 0 16px; padding:12px 14px; border-radius:var(--r-bloc); background:var(--rouge-clair); color:var(--rouge-fonce); font-size:13.5px; line-height:1.55;")}
          >
            <strong>Les signalements n&apos;ont pas pu être lus.</strong>
            <br />
            {etat.erreur}
            <br />
            Vérifie que <code>ADMIN_TOKEN</code> a la lecture de{" "}
            <code>yombal_signalement</code> et de <code>directus_files</code>.
          </p>
        )}

        {!etat.erreur && etat.lignes.length === 0 && (
          <p style={s("margin:0; padding:28px 0; text-align:center; font-size:14px; color:var(--tertiaire);")}>
            {recherche.trim() || statut || secteur !== null
              ? "Aucun dossier ne correspond à ce filtre."
              : "Aucun signalement pour l'instant."}
          </p>
        )}

        {etat.lignes.length > 0 && (
          <ul style={s("list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:8px;")}>
            {etat.lignes.map((ligne) => (
              <li key={ligne.id}>
                <Rangee ligne={ligne} ouvrir={() => setOuvertId(ligne.id)} />
              </li>
            ))}
          </ul>
        )}

        {etat.pages > 1 && (
          <div style={s("margin-top:16px; display:flex; gap:10px; align-items:center; justify-content:center;")}>
            <button
              type="button"
              disabled={etat.page <= 1 || enCours}
              onClick={() => setNumero(etat.page - 1)}
              style={boutonPale(etat.page > 1 && !enCours)}
            >
              Précédents
            </button>
            <span style={s("font-size:13px; color:var(--tertiaire);")}>
              page {etat.page} sur {etat.pages}
            </span>
            <button
              type="button"
              disabled={etat.page >= etat.pages || enCours}
              onClick={() => setNumero(etat.page + 1)}
              style={boutonPale(etat.page < etat.pages && !enCours)}
            >
              Suivants
            </button>
          </div>
        )}

        {ouvert && (
          <Dossier
            key={ouvert.id}
            ligne={ouvert}
            fermer={() => setOuvertId(null)}
            remplacer={remplacer}
          />
        )}
      </section>
    </>
  );
}

function Onglet({
  libelle,
  nombre,
  actif,
  onClick,
}: {
  libelle: string;
  nombre: number;
  actif: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={sx("min-height:34px; padding:0 13px; border-radius:999px; font-size:13px; font-weight:700; cursor:pointer; white-space:nowrap;", {
        background: actif ? "var(--noir)" : "var(--carte)",
        color: actif ? "#fff" : "var(--texte-3)",
      })}
    >
      {libelle}
      <span
        style={sx("margin-left:7px; font-size:12px; font-weight:600;", {
          color: actif ? "rgba(255,255,255,.65)" : "var(--tertiaire)",
        })}
      >
        {nombre}
      </span>
    </button>
  );
}

/** Une ligne de la file : de quoi décider si on l'ouvre, et rien de plus. */
function Rangee({ ligne, ouvrir }: { ligne: Signalement; ouvrir: () => void }) {
  const photos = [ligne.photo_1, ligne.photo_2].filter(Boolean).length;
  const lieu = [ligne.commune, ligne.region].filter(Boolean).join(", ");

  return (
    <button
      type="button"
      onClick={ouvrir}
      style={s("width:100%; text-align:left; padding:13px 15px; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bloc); background:var(--champ-fond); cursor:pointer; display:flex; gap:14px; align-items:flex-start; justify-content:space-between; flex-wrap:wrap;")}
    >
      <span style={s("flex:1; min-width:220px; display:block;")}>
        <span style={s("display:flex; gap:9px; align-items:center; flex-wrap:wrap; margin-bottom:4px;")}>
          <span style={s(MONO + " font-size:12px; font-weight:700; color:var(--tertiaire);")}>
            {ligne.reference ?? "—"}
          </span>
          <Pastille statut={ligne.statut} />
        </span>

        <span style={s("display:block; font-size:15px; font-weight:700; color:var(--noir); line-height:1.35;")}>
          {ligne.produit ?? "(produit non renseigné)"}
        </span>

        <span style={s("display:block; margin-top:3px; font-size:12.5px; color:var(--tertiaire); line-height:1.5;")}>
          {[ligne.secteur, ligne.marque, lieu || (ligne.anonyme ? "anonyme" : null)]
            .filter(Boolean)
            .join(" · ") || "—"}
        </span>
      </span>

      <span style={s("display:flex; flex-direction:column; align-items:flex-end; gap:5px;")}>
        <span style={s("font-size:12.5px; color:var(--tertiaire); white-space:nowrap;")}>
          {quand(ligne.date_created)}
        </span>
        {/* Ce que porte le dossier, dit avant de l'ouvrir : une note vocale de
            deux minutes ne se traite pas entre deux portes. */}
        <span style={s("display:flex; gap:8px; font-size:12px; color:var(--texte-3); white-space:nowrap;")}>
          {photos > 0 && <span>{photos} photo{photos > 1 ? "s" : ""}</span>}
          {ligne.note_vocale && (
            <span style={s("font-weight:700; color:var(--vert-fonce);")}>
              voix{ligne.note_vocale_duree ? ` ${duree(ligne.note_vocale_duree)}` : ""}
            </span>
          )}
          {ligne.description && <span>récit</span>}
        </span>
      </span>
    </button>
  );
}

/* --------------------------------------------------------------------------
   Le dossier
   -------------------------------------------------------------------------- */

function Dossier({
  ligne,
  fermer,
  remplacer,
}: {
  ligne: Signalement;
  fermer: () => void;
  remplacer: (avant: Signalement, apres: Signalement) => void;
}) {
  const [statut, setStatut] = useState<Statut>(statutDe(ligne.statut));
  const [transmisA, setTransmisA] = useState(ligne.transmis_a ?? "");
  const [dateTransmission, setDateTransmission] = useState(
    pourChamp(ligne.date_transmission),
  );
  const [note, setNote] = useState(ligne.note_interne ?? "");
  const [journal, setJournal] = useState<{ ok: boolean; texte: string } | null>(null);
  const [enCours, lancer] = useTransition();
  const [agrandie, setAgrandie] = useState<string | null>(null);

  /* Échap ferme ce qui est au-dessus : la photo en grand d'abord, le dossier
     ensuite. L'ordre inverse ferait disparaître le dossier sous une photo. */
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (agrandie) setAgrandie(null);
      else fermer();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [agrandie, fermer]);

  const photos = [ligne.photo_1, ligne.photo_2].filter(
    (id): id is string => Boolean(id),
  );

  /* Passer un dossier en « transmis » sans dire quand ne laisse pas de trace
     utilisable : la date est proposée, l'opérateur peut la corriger. */
  function changerStatut(prochain: Statut) {
    setStatut(prochain);
    if (prochain === "transmis" && !dateTransmission) {
      setDateTransmission(pourChamp(new Date().toISOString()));
    }
  }

  const modifie =
    statut !== statutDe(ligne.statut) ||
    transmisA !== (ligne.transmis_a ?? "") ||
    dateTransmission !== pourChamp(ligne.date_transmission) ||
    note !== (ligne.note_interne ?? "");

  function enregistrer() {
    lancer(async () => {
      const r = await enregistrerSignalement(ligne.id, {
        statut,
        transmis_a: transmisA,
        date_transmission: dateTransmission || null,
        note_interne: note,
      });
      if (r.erreur || !r.ligne) {
        setJournal({ ok: false, texte: r.erreur ?? "Enregistrement impossible." });
        return;
      }
      remplacer(ligne, r.ligne);
      setJournal({ ok: true, texte: "Dossier enregistré." });
    });
  }

  return (
    <div
      onClick={fermer}
      style={s("position:fixed; inset:0; z-index:50; background:rgba(10,10,10,.55); display:flex; align-items:flex-start; justify-content:center; padding:24px; overflow-y:auto;")}
    >
      <div
        role="dialog"
        aria-label={`Signalement ${ligne.reference ?? ""}`}
        onClick={(e) => e.stopPropagation()}
        style={s("width:100%; max-width:720px; background:var(--carte); border-radius:var(--r-carte); overflow:hidden; margin:auto;")}
      >
        {/* En-tête collant : la référence et le bouton de fermeture restent
            atteignables au bas d'un long récit. */}
        <div style={s("position:sticky; top:0; z-index:2; display:flex; align-items:center; justify-content:space-between; gap:14px; padding:15px 20px; background:var(--carte); border-bottom:1px solid var(--bordure);")}>
          <div style={s("display:flex; align-items:center; gap:10px; flex-wrap:wrap;")}>
            <strong style={s(MONO + " font-size:13.5px; color:var(--noir);")}>
              {ligne.reference ?? "sans référence"}
            </strong>
            <Pastille statut={ligne.statut} />
          </div>
          <button
            type="button"
            onClick={fermer}
            style={s("min-height:34px; padding:0 14px; border-radius:var(--r-bouton); font-size:13px; font-weight:700; background:var(--carte); cursor:pointer;")}
          >
            Fermer
          </button>
        </div>

        <div style={s("padding:20px; display:flex; flex-direction:column; gap:22px;")}>
          <Bloc titre="Ce qui est signalé">
            <Grille>
              <Fait libelle="Produit ou service" valeur={ligne.produit} fort />
              <Fait libelle="Secteur" valeur={ligne.secteur} />
              <Fait libelle="Marque ou enseigne" valeur={ligne.marque} />
              <Fait libelle="Déposé le" valeur={quand(ligne.date_created)} />
            </Grille>
          </Bloc>

          <Bloc titre="Le récit">
            {ligne.description ? (
              <p style={s("margin:0; font-size:14.5px; line-height:1.65; color:var(--texte-2); white-space:pre-wrap;")}>
                {ligne.description}
              </p>
            ) : (
              <Vide>
                Rien à l&apos;écrit
                {ligne.note_vocale ? " — tout a été dit à la voix." : "."}
              </Vide>
            )}
          </Bloc>

          {/* La note vocale n'est pas un accessoire : le wolof et les langues
              parlées passent mal à l'écrit, et beaucoup de dossiers ne tiennent
              que là-dedans. */}
          <Bloc titre="La note vocale">
            {ligne.note_vocale ? (
              <Lecteur
                /* La clé remet le lecteur à neuf quand on passe d'un dossier à
                   l'autre : sans elle, React garderait le même élément `audio`
                   et, avec lui, la position et la durée du dossier précédent. */
                key={ligne.note_vocale}
                src={piece(ligne.note_vocale)}
                telecharger={piece(ligne.note_vocale, true)}
                dureeAnnoncee={ligne.note_vocale_duree}
              />
            ) : (
              <Vide>Aucune note vocale.</Vide>
            )}
          </Bloc>

          <Bloc titre={`Les photos${photos.length ? ` (${photos.length})` : ""}`}>
            {photos.length ? (
              <div style={s("display:flex; gap:10px; flex-wrap:wrap;")}>
                {photos.map((id, rang) => (
                  <Vignette
                    key={id}
                    id={id}
                    rang={rang + 1}
                    agrandir={() => setAgrandie(id)}
                  />
                ))}
              </div>
            ) : (
              <Vide>Aucune photo.</Vide>
            )}
          </Bloc>

          <Bloc titre="Le signalant">
            {ligne.anonyme ? (
              <p style={s("margin:0; padding:12px 14px; border-radius:var(--r-bloc); background:var(--jaune-clair); color:var(--jaune-texte); font-size:13.5px; line-height:1.55;")}>
                <strong>Signalement anonyme.</strong> Ni localité ni contact
                n&apos;ont été transmis — le formulaire ne les a pas envoyés, il
                n&apos;y a rien à retrouver ailleurs.
              </p>
            ) : (
              <>
                <Grille>
                  <Fait libelle="Région" valeur={ligne.region} />
                  <Fait libelle="Commune ou quartier" valeur={ligne.commune} />
                  <Fait libelle="Contact" valeur={ligne.contact} mono />
                </Grille>
                {ligne.contact && (
                  <p style={s("margin:10px 0 0; font-size:12.5px; line-height:1.5; color:var(--tertiaire);")}>
                    Donnée personnelle : ne quitte le CMS que si l&apos;autorité
                    saisie en a besoin, et jamais en publication.
                  </p>
                )}
              </>
            )}
          </Bloc>

          {/* --------------------------------------------------- le traitement */}

          <div style={s("padding-top:20px; border-top:1px solid var(--bordure);")}>
            <h3 style={s("margin:0 0 4px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:15.5px; font-weight:800; color:var(--noir);")}>
              Traitement
            </h3>
            <p style={s("margin:0 0 16px; font-size:12.5px; line-height:1.5; color:var(--tertiaire);")}>
              La seule partie du dossier qui s&apos;écrit depuis ici.
              {ligne.date_updated && (
                <> Dernière modification : {quand(ligne.date_updated)}.</>
              )}
            </p>

            <div style={s("display:flex; flex-direction:column; gap:14px;")}>
              <label style={s("display:block;")}>
                <span style={s(ETIQUETTE)}>Statut</span>
                <select
                  value={statut}
                  onChange={(e) => changerStatut(e.target.value as Statut)}
                  style={s(CHAMP)}
                >
                  {STATUTS.map((m) => (
                    <option key={m.valeur} value={m.valeur}>
                      {m.libelle}
                    </option>
                  ))}
                </select>
                <span style={s("display:block; margin-top:6px; font-size:12.5px; line-height:1.45; color:var(--tertiaire);")}>
                  {STATUTS.find((m) => m.valeur === statut)?.aide}
                </span>
              </label>

              <div style={s("display:grid; gap:14px; grid-template-columns:repeat(auto-fit,minmax(210px,1fr));")}>
                <label style={s("display:block;")}>
                  <span style={s(ETIQUETTE)}>Transmis à</span>
                  <input
                    value={transmisA}
                    onChange={(e) => setTransmisA(e.target.value)}
                    maxLength={200}
                    placeholder="Direction du Commerce intérieur"
                    style={s(CHAMP)}
                  />
                </label>
                <label style={s("display:block;")}>
                  <span style={s(ETIQUETTE)}>Date de transmission</span>
                  <input
                    type="datetime-local"
                    value={dateTransmission}
                    onChange={(e) => setDateTransmission(e.target.value)}
                    style={s(CHAMP)}
                  />
                </label>
              </div>

              <label style={s("display:block;")}>
                <span style={s(ETIQUETTE)}>Note interne</span>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={5}
                  maxLength={8000}
                  placeholder="Vérifications faites, pièces manquantes, suites données. Jamais public."
                  style={s(CHAMP + " line-height:1.6; resize:vertical;")}
                />
              </label>
            </div>

            <div style={s("margin-top:16px; display:flex; gap:10px; align-items:center; flex-wrap:wrap;")}>
              <button
                type="button"
                disabled={!modifie || enCours}
                onClick={enregistrer}
                style={bouton("var(--vert)", modifie && !enCours)}
              >
                {enCours ? "Enregistrement…" : "Enregistrer le suivi"}
              </button>
              {!modifie && !journal && (
                <span style={s("font-size:13px; color:var(--tertiaire);")}>
                  Rien à enregistrer.
                </span>
              )}
            </div>

            {journal && (
              <p
                role="status"
                style={sx("margin:14px 0 0; padding:12px 14px; border-radius:var(--r-bloc); font-size:13.5px; line-height:1.5;", {
                  background: journal.ok ? "var(--vert-tres-clair)" : "var(--rouge-clair)",
                  color: journal.ok ? "var(--vert-fonce)" : "var(--rouge-fonce)",
                })}
              >
                {journal.texte}
              </p>
            )}
          </div>
        </div>
      </div>

      {agrandie && (
        <Loupe id={agrandie} fermer={() => setAgrandie(null)} />
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
   Les pièces
   -------------------------------------------------------------------------- */

/**
 * Une photo du dossier.
 *
 * Le cas d'échec est traité et non laissé à l'icône brisée du navigateur : une
 * pièce qui ne s'affiche pas vient presque toujours d'un droit manquant sur
 * `directus_files`, pas d'un fichier perdu — et un modérateur qui croit le
 * dossier vide classe un signalement qui ne l'était pas.
 */
function Vignette({
  id,
  rang,
  agrandir,
}: {
  id: string;
  rang: number;
  agrandir: () => void;
}) {
  const [casse, setCasse] = useState(false);

  if (casse) {
    return (
      <span style={s("width:150px; height:150px; display:flex; align-items:center; justify-content:center; text-align:center; padding:10px; border-radius:var(--r-bloc); background:var(--rouge-clair); color:var(--rouge-fonce); font-size:12px; line-height:1.45;")}>
        Photo {rang} illisible — droit manquant sur la médiathèque.
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={agrandir}
      title={`Photo ${rang} — cliquer pour agrandir`}
      style={s("padding:0; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bloc); overflow:hidden; cursor:zoom-in; background:var(--fond); line-height:0;")}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={piece(id)}
        alt={`Photo ${rang} du signalement`}
        loading="lazy"
        onError={() => setCasse(true)}
        style={s("width:150px; height:150px; object-fit:cover; display:block;")}
      />
    </button>
  );
}

/** La photo en grand, au-dessus du dossier. */
function Loupe({ id, fermer }: { id: string; fermer: () => void }) {
  return (
    <div
      onClick={fermer}
      style={s("position:fixed; inset:0; z-index:60; background:rgba(10,10,10,.88); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; padding:24px; cursor:zoom-out;")}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={piece(id)}
        alt="Photo du signalement, en grand"
        style={s("max-width:100%; max-height:82vh; object-fit:contain; border-radius:var(--r-bloc);")}
      />
      <div
        onClick={(e) => e.stopPropagation()}
        style={s("display:flex; gap:12px; align-items:center; cursor:auto;")}
      >
        <a
          href={piece(id, true)}
          style={s("font-size:13.5px; font-weight:700; color:#fff;")}
        >
          Télécharger
        </a>
        <button
          type="button"
          onClick={fermer}
          style={s("min-height:34px; padding:0 14px; border-radius:var(--r-bouton); font-size:13px; font-weight:700; background:var(--carte); cursor:pointer;")}
        >
          Fermer
        </button>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Petits blocs de mise en page
   -------------------------------------------------------------------------- */

function Bloc({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 style={s(ETIQUETTE + " margin:0 0 9px;")}>{titre}</h3>
      {children}
    </div>
  );
}

const Grille = ({ children }: { children: React.ReactNode }) => (
  <div style={s("display:grid; gap:12px 18px; grid-template-columns:repeat(auto-fit,minmax(190px,1fr));")}>
    {children}
  </div>
);

function Fait({
  libelle,
  valeur,
  fort,
  mono,
}: {
  libelle: string;
  valeur: string | null;
  fort?: boolean;
  mono?: boolean;
}) {
  return (
    <div>
      <p style={s("margin:0 0 2px; font-size:12px; color:var(--tertiaire);")}>
        {libelle}
      </p>
      <p
        style={sx((mono ? MONO : "") + " margin:0; line-height:1.45; word-break:break-word;", {
          fontSize: fort ? "16px" : "14.5px",
          fontWeight: fort ? 700 : 500,
          color: valeur ? (fort ? "var(--noir)" : "var(--texte-2)") : "var(--gris-clair)",
        })}
      >
        {valeur || "non renseigné"}
      </p>
    </div>
  );
}

const Vide = ({ children }: { children: React.ReactNode }) => (
  <p style={s("margin:0; font-size:13.5px; color:var(--gris-clair);")}>{children}</p>
);
