"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  apercu,
  deconnecter,
  envoyer,
  essai,
  importer,
  reouvrirFile,
} from "@/app/admin/actions";
import { IMPORT_INITIAL, type PageSignalements } from "@/lib/admin/etats";
import type { Tableau } from "@/lib/admin/abonnes";
import { s, sx } from "@/lib/poc/style";
import { Ruban } from "@/components/poc/logo";
import { Signalements } from "@/components/admin/signalements";

const CARTE =
  "background:var(--carte); border:var(--trait-fin) solid var(--bordure);" +
  " border-radius:var(--r-carte); padding:24px;";

const TITRE_SECTION =
  "margin:0 0 4px; font-family:var(--font-titre),var(--font-corps),sans-serif;" +
  " font-size:17px; font-weight:800; letter-spacing:-.01em; color:var(--noir);";

const AIDE = "margin:0 0 20px; font-size:13.5px; line-height:1.55; color:var(--tertiaire);";

const CHAMP =
  "width:100%; padding:12px 14px; font-size:15px; font-family:inherit;" +
  " border:var(--trait) solid var(--desactive-fond); border-radius:var(--r-bouton);" +
  " background:var(--champ-fond); color:var(--texte); outline:none;";

/** Le seul bouton plein de la page : celui qui déclenche l'envoi. */
const bouton = (couleur: string, actif: boolean) =>
  sx("min-height:46px; padding:0 20px; border-radius:var(--r-bouton); font-size:15px; font-weight:700;", {
    background: actif ? couleur : "var(--bordure-claire)",
    color: actif ? "#fff" : "var(--desactive-texte)",
    cursor: actif ? "pointer" : "not-allowed",
  });

const boutonPale = (actif: boolean) =>
  sx("min-height:46px; padding:0 20px; border-radius:var(--r-bouton); font-size:15px; font-weight:700; background:var(--carte);", {
    color: actif ? "var(--noir)" : "var(--desactive-texte)",
    cursor: actif ? "pointer" : "not-allowed",
  });

export function Console({
  debut,
  signalements,
}: {
  debut: Tableau;
  signalements: PageSignalements;
}) {
  const router = useRouter();

  return (
    <div
      className="charte"
      style={s("min-height:100vh; background:var(--fond); font-family:var(--font-corps),Helvetica,Arial,sans-serif; color:var(--texte);")}
    >
      <Ruban hauteur="10px" />

      <header style={s("max-width:940px; margin:0 auto; padding:28px 24px 8px; display:flex; align-items:baseline; justify-content:space-between; gap:16px; flex-wrap:wrap;")}>
        <div>
          <p style={s("margin:0 0 2px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:12.5px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color:var(--vert);")}>
            #30JoursPourLeJustePrix
          </p>
          <h1 style={s("margin:0; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:27px; font-weight:800; letter-spacing:-.03em; color:var(--noir);")}>
            Backoffice
          </h1>
        </div>
        <form action={deconnecter}>
          <button type="submit" style={s("min-height:38px; padding:0 16px; border-radius:var(--r-bouton); font-size:13.5px; font-weight:700; background:var(--carte); color:var(--texte-3); cursor:pointer;")}>
            Se déconnecter
          </button>
        </form>
      </header>

      <main style={s("max-width:940px; margin:0 auto; padding:16px 24px 64px; display:flex; flex-direction:column; gap:20px;")}>
        <Chiffres t={debut} />
        {/* La file de traitement passe avant la campagne : c'est le travail
            quotidien du backoffice, l'envoi est ponctuel. */}
        <Signalements debut={signalements} />
        <Envoi t={debut} rafraichir={() => router.refresh()} />
        <Import rafraichir={() => router.refresh()} />
        <Derniers t={debut} />
      </main>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Tableau de bord
   -------------------------------------------------------------------------- */

function Chiffres({ t }: { t: Tableau }) {
  /* La plus haute barre donne l'échelle. Un plancher à 1 évite la division par
     zéro d'une semaine sans aucune inscription. */
  const sommet = Math.max(1, ...t.parJour.map((j) => j.nombre));

  return (
    <section style={s("display:grid; gap:16px; grid-template-columns:repeat(auto-fit,minmax(190px,1fr));")}>
      <Nombre valeur={t.total} libelle="abonnés" ton="var(--noir)" />
      <Nombre valeur={t.enAttente} libelle="en attente d'envoi" ton="var(--vert)" />
      <Nombre valeur={t.servis} libelle="déjà servis" ton="var(--tertiaire)" />

      <div style={s(CARTE + " grid-column:1/-1;")}>
        <p style={s("margin:0 0 14px; font-size:13px; font-weight:600; color:var(--texte-3);")}>
          Inscriptions des sept derniers jours
        </p>
        <div style={s("display:flex; align-items:flex-end; gap:10px; height:88px;")}>
          {t.parJour.map((j) => (
            <div key={j.jour} style={s("flex:1; display:flex; flex-direction:column; align-items:center; gap:6px;")}>
              <span style={s("font-size:12px; font-weight:700; color:var(--texte-2);")}>
                {j.nombre}
              </span>
              <div
                title={`${j.jour} — ${j.nombre}`}
                style={sx("width:100%; border-radius:4px 4px 0 0; background:var(--vert); min-height:3px;", {
                  height: `${Math.round((j.nombre / sommet) * 52)}px`,
                })}
              />
              <span style={s("font-size:11px; color:var(--tertiaire);")}>
                {j.jour.slice(8)}/{j.jour.slice(5, 7)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Nombre({
  valeur,
  libelle,
  ton,
}: {
  valeur: number;
  libelle: string;
  ton: string;
}) {
  return (
    <div style={s(CARTE)}>
      <p style={sx("margin:0; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:34px; font-weight:800; letter-spacing:-.03em; line-height:1;", { color: ton })}>
        {valeur.toLocaleString("fr-FR")}
      </p>
      <p style={s("margin:6px 0 0; font-size:13px; color:var(--tertiaire);")}>
        {libelle}
      </p>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Envoi de campagne
   -------------------------------------------------------------------------- */

function Envoi({ t, rafraichir }: { t: Tableau; rafraichir: () => void }) {
  const [objet, setObjet] = useState("");
  const [titre, setTitre] = useState("");
  const [corps, setCorps] = useState("");
  const [destinataireEssai, setDestinataireEssai] = useState("");

  const [enCours, setEnCours] = useState(false);
  const [faits, setFaits] = useState(0);
  const [ecartees, setEcartees] = useState<{
    nombre: number;
    exemples: string[];
  }>({ nombre: 0, exemples: [] });
  const [journal, setJournal] = useState<string | null>(null);
  const [rendu, setRendu] = useState<string | null>(null);
  const [transition, lancerTransition] = useTransition();

  /* L'arrêt passe par une référence et non par un état : la boucle d'envoi lit
     la valeur à chaque tour, or elle a capturé l'état tel qu'il était à son
     premier tour. Une référence, elle, est toujours la même boîte. */
  const arret = useRef(false);

  const message = { objet, titre, corps };
  const complet = objet.trim() && titre.trim() && corps.trim();
  const aEnvoyer = Math.max(0, t.enAttente - faits);

  async function lancer() {
    if (!complet || enCours) return;
    const confirme = window.confirm(
      `Envoyer « ${objet.trim()} » à ${t.enAttente.toLocaleString("fr-FR")} destinataires ?\n\n` +
        "L'envoi part par tranches de 100 et peut être arrêté en cours. " +
        "Les adresses déjà servies ne recevront pas le message une seconde fois.",
    );
    if (!confirme) return;

    arret.current = false;
    setEnCours(true);
    setFaits(0);
    setEcartees({ nombre: 0, exemples: [] });
    setJournal(null);

    let total = 0;
    /* Les adresses malformées sont comptées sur toute la campagne et non par
       tranche : sur trois mille lignes, elles arrivent une par une et un
       message par tranche noierait le reste. Les premières rencontrées sont
       gardées telles quelles, ce sont elles qu'on ira corriger au CMS. */
    let ecartees = 0;
    let exemples: string[] = [];

    for (;;) {
      const r = await envoyer(message);

      ecartees += r.ecartees;
      exemples = [...exemples, ...r.exemples].slice(0, 5);
      setEcartees({ nombre: ecartees, exemples });

      if (r.statut === "erreur") {
        setJournal(`Arrêté après ${total} envois — ${r.message}`);
        break;
      }

      total += r.envoyes;
      setFaits(total);

      if (r.statut === "fini") {
        setJournal(`Terminé : ${total} message${total > 1 ? "s" : ""} envoyé${total > 1 ? "s" : ""}.`);
        break;
      }
      if (arret.current) {
        setJournal(`Arrêté à ${total} envois. La file garde sa place : relancer reprendra ici.`);
        break;
      }
    }

    setEnCours(false);
    rafraichir();
  }

  async function voirApercu() {
    const html = await apercu(message);
    setRendu(html);
  }

  async function envoyerEssai() {
    const cible = destinataireEssai.trim();
    if (!cible) return;
    const r = await essai(message, cible);
    setJournal(r.erreur ? `Essai refusé — ${r.erreur}` : `Essai envoyé à ${cible}.`);
  }

  async function rouvrir() {
    const confirme = window.confirm(
      `Remettre les ${t.servis.toLocaleString("fr-FR")} adresses déjà servies dans la file ?\n\n` +
        "À faire seulement pour ouvrir une NOUVELLE campagne. Si tu relances ensuite " +
        "un envoi, tout le monde recevra le message, y compris ceux qui l'ont déjà reçu.",
    );
    if (!confirme) return;
    const r = await reouvrirFile();
    setJournal(r.erreur ?? `${r.remis} adresses remises en attente.`);
    setFaits(0);
    rafraichir();
  }

  return (
    <section style={s(CARTE)}>
      <h2 style={s(TITRE_SECTION)}>Envoyer un message à la liste</h2>
      <p style={s(AIDE)}>
        Le message part par tranches de 100 et se reprend là où il s&apos;est
        arrêté : ferme l&apos;onglet, relance plus tard, personne ne recevra
        deux fois. Fais toujours un essai sur ta propre adresse avant.
      </p>

      <div style={s("display:flex; flex-direction:column; gap:14px;")}>
        <Ligne libelle="Objet du courriel" aide="Ce que la boîte de réception affiche. Évite le mot-dièse en tête : les filtres le lisent comme une marque d'envoi de masse.">
          <input
            value={objet}
            onChange={(e) => setObjet(e.target.value)}
            placeholder="Le plan d'action des 30 jours est publié"
            style={s(CHAMP)}
          />
        </Ligne>

        <Ligne libelle="Titre dans le message" aide="Le grand titre en haut du corps du message.">
          <input
            value={titre}
            onChange={(e) => setTitre(e.target.value)}
            placeholder="Le plan d'action est là."
            style={s(CHAMP)}
          />
        </Ligne>

        <Ligne libelle="Corps" aide="Une ligne vide sépare deux paragraphes. Le drapeau, le verrouillage, la signature et le pied de désinscription sont ajoutés automatiquement.">
          <textarea
            value={corps}
            onChange={(e) => setCorps(e.target.value)}
            rows={9}
            placeholder={"Voici le plan d'action complet des trente jours.\n\nIl combine une tournée médiatique, une campagne digitale, des actions sur le terrain et un boycott citoyen ciblé."}
            style={s(CHAMP + " line-height:1.6; resize:vertical;")}
          />
        </Ligne>
      </div>

      {/* Barre d'actions. L'aperçu et l'essai précèdent l'envoi dans l'ordre de
          lecture parce qu'ils devraient le précéder dans l'usage. */}
      <div style={s("margin-top:20px; display:flex; gap:10px; flex-wrap:wrap; align-items:center;")}>
        <button
          type="button"
          disabled={!complet || transition}
          onClick={() => lancerTransition(voirApercu)}
          style={boutonPale(Boolean(complet) && !transition)}
        >
          Aperçu
        </button>

        <input
          value={destinataireEssai}
          onChange={(e) => setDestinataireEssai(e.target.value)}
          placeholder="ton@adresse.sn"
          style={s(CHAMP + " width:auto; flex:1; min-width:180px; padding:11px 14px;")}
        />
        <button
          type="button"
          disabled={!complet || !destinataireEssai.trim() || transition}
          onClick={() => lancerTransition(envoyerEssai)}
          style={boutonPale(Boolean(complet && destinataireEssai.trim()) && !transition)}
        >
          Envoi d&apos;essai
        </button>
      </div>

      <div style={s("margin-top:14px; padding-top:16px; border-top:1px solid var(--bordure-claire); display:flex; gap:10px; flex-wrap:wrap; align-items:center;")}>
        {enCours ? (
          <button
            type="button"
            onClick={() => {
              arret.current = true;
            }}
            style={bouton("var(--rouge)", true)}
          >
            Arrêter après la tranche
          </button>
        ) : (
          <button
            type="button"
            disabled={!complet || t.enAttente === 0}
            onClick={lancer}
            style={bouton("var(--vert)", Boolean(complet) && t.enAttente > 0)}
          >
            Envoyer aux {t.enAttente.toLocaleString("fr-FR")} en attente
          </button>
        )}

        <button
          type="button"
          disabled={enCours || t.servis === 0}
          onClick={rouvrir}
          style={boutonPale(!enCours && t.servis > 0)}
        >
          Réarmer la file
        </button>
      </div>

      {enCours && (
        <Progression faits={faits} total={t.enAttente} restants={aEnvoyer} />
      )}

      {/* Les adresses malformées sont sorties de la file sans envoi : sans ce
          bloc, l'opérateur verrait un compteur d'envoyés inférieur au nombre
          d'abonnés sans jamais savoir pourquoi. */}
      {ecartees.nombre > 0 && (
        <div
          style={s("margin:14px 0 0; padding:12px 14px; border-radius:var(--r-bloc); background:var(--jaune-clair); color:var(--jaune-texte); font-size:13.5px; line-height:1.55;")}
        >
          <strong>
            {ecartees.nombre} adresse{ecartees.nombre > 1 ? "s" : ""} écartée
            {ecartees.nombre > 1 ? "s" : ""} — forme invalide, aucun message
            envoyé.
          </strong>
          <br />
          Elles sont sorties de la file pour ne pas la bloquer. À corriger dans
          le CMS, puis à réarmer si tu veux les servir.
          {ecartees.exemples.length > 0 && (
            <>
              <br />
              <span style={s("font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:12.5px;")}>
                {ecartees.exemples.join(" · ")}
                {ecartees.nombre > ecartees.exemples.length ? " …" : ""}
              </span>
            </>
          )}
        </div>
      )}

      {journal && (
        <p
          role="status"
          style={sx("margin:14px 0 0; padding:12px 14px; border-radius:var(--r-bloc); font-size:13.5px; line-height:1.5;", {
            background: journal.includes("—") ? "var(--rouge-clair)" : "var(--vert-tres-clair)",
            color: journal.includes("—") ? "var(--rouge-fonce)" : "var(--vert-fonce)",
          })}
        >
          {journal}
        </p>
      )}

      {rendu && <Apercu html={rendu} fermer={() => setRendu(null)} />}
    </section>
  );
}

function Progression({
  faits,
  total,
  restants,
}: {
  faits: number;
  total: number;
  restants: number;
}) {
  const part = total ? Math.min(100, Math.round((faits / total) * 100)) : 0;
  return (
    <div style={s("margin-top:16px;")}>
      <div style={s("display:flex; justify-content:space-between; font-size:13px; color:var(--texte-3); margin-bottom:7px;")}>
        <span>
          {faits.toLocaleString("fr-FR")} envoyés · {restants.toLocaleString("fr-FR")} restants
        </span>
        <span style={s("font-weight:700;")}>{part} %</span>
      </div>
      <div style={s("height:9px; border-radius:999px; background:var(--bordure-claire); overflow:hidden;")}>
        <div style={sx("height:100%; background:var(--vert); transition:width .3s ease;", { width: `${part}%` })} />
      </div>
      <p style={s("margin:9px 0 0; font-size:12.5px; color:var(--tertiaire);")}>
        Garde cet onglet ouvert : c&apos;est lui qui enchaîne les tranches.
      </p>
    </div>
  );
}

/**
 * L'aperçu est rendu dans une `iframe` isolée (`sandbox` sans permission).
 * Le message contient son propre `<html>` et ses propres styles : l'injecter
 * dans la page mélangerait les deux feuilles, et l'aperçu ne montrerait plus
 * ce que le destinataire verra.
 */
function Apercu({ html, fermer }: { html: string; fermer: () => void }) {
  return (
    <div
      onClick={fermer}
      style={s("position:fixed; inset:0; z-index:50; background:rgba(10,10,10,.55); display:flex; align-items:center; justify-content:center; padding:24px;")}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={s("width:100%; max-width:640px; max-height:88vh; display:flex; flex-direction:column; background:var(--carte); border-radius:var(--r-carte); overflow:hidden;")}
      >
        <div style={s("display:flex; align-items:center; justify-content:space-between; padding:14px 18px; border-bottom:1px solid var(--bordure);")}>
          <strong style={s("font-size:14px;")}>Aperçu du message</strong>
          <button
            type="button"
            onClick={fermer}
            style={s("min-height:34px; padding:0 14px; border-radius:var(--r-bouton); font-size:13px; font-weight:700; background:var(--carte); cursor:pointer;")}
          >
            Fermer
          </button>
        </div>
        <iframe
          title="Aperçu du message"
          srcDoc={html}
          sandbox=""
          style={s("flex:1; width:100%; min-height:60vh; border:0; background:#f4f5f4;")}
        />
      </div>
    </div>
  );
}

function Ligne({
  libelle,
  aide,
  children,
}: {
  libelle: string;
  aide: string;
  children: React.ReactNode;
}) {
  return (
    <label style={s("display:block;")}>
      <span style={s("display:block; margin-bottom:5px; font-size:13px; font-weight:600; color:var(--texte-2);")}>
        {libelle}
      </span>
      <span style={s("display:block; margin-bottom:7px; font-size:12.5px; line-height:1.45; color:var(--tertiaire);")}>
        {aide}
      </span>
      {children}
    </label>
  );
}

/* --------------------------------------------------------------------------
   Import CSV
   -------------------------------------------------------------------------- */

function Import({ rafraichir }: { rafraichir: () => void }) {
  const [etat, action, enCours] = useActionState(importer, IMPORT_INITIAL);

  /* Les chiffres du tableau de bord viennent du serveur : après un import
     réussi, ils sont faux tant qu'on ne redemande pas la page. Le rafraîchi
     est déclenché depuis un effet et non pendant le rendu — appeler le routeur
     en plein rendu déclenche un avertissement React, et le mode strict rejoue
     le rendu, donc l'appel. */
  useEffect(() => {
    if (etat.statut === "ok") rafraichir();
    // `rafraichir` est recréée à chaque rendu du parent ; la dépendre relancerait
    // l'effet en boucle. Le message d'état est ce qui identifie un import donné.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etat.statut, etat.message]);

  const d = etat.detail;

  return (
    <section style={s(CARTE)}>
      <h2 style={s(TITRE_SECTION)}>Importer des adresses (CSV)</h2>
      <p style={s(AIDE)}>
        Une colonne d&apos;adresses suffit ; l&apos;en-tête est reconnu s&apos;il
        s&apos;appelle « email », « mail », « adresse » ou « courriel ». Le
        point-virgule d&apos;Excel comme la virgule sont acceptés. Les adresses
        déjà connues sont ignorées, et{" "}
        <strong>aucun message n&apos;est envoyé à l&apos;import</strong>.
      </p>

      <form action={action} style={s("display:flex; gap:10px; flex-wrap:wrap; align-items:center;")}>
        <input
          type="file"
          name="fichier"
          accept=".csv,text/csv,text/plain"
          required
          style={s("flex:1; min-width:220px; font-size:14px; color:var(--texte-3);")}
        />
        <button type="submit" disabled={enCours} style={bouton("var(--vert)", !enCours)}>
          {enCours ? "Import…" : "Importer"}
        </button>
      </form>

      {etat.statut !== "vide" && (
        <div
          role="status"
          style={sx("margin-top:16px; padding:14px 16px; border-radius:var(--r-bloc); font-size:13.5px; line-height:1.6;", {
            background: etat.statut === "ok" ? "var(--vert-tres-clair)" : "var(--rouge-clair)",
            color: etat.statut === "ok" ? "var(--vert-fonce)" : "var(--rouge-fonce)",
          })}
        >
          <strong>{etat.message}</strong>
          {d && (
            <ul style={s("margin:8px 0 0; padding-left:18px;")}>
              <li>{d.lues} adresses valides et distinctes dans le fichier</li>
              <li>{d.dejaConnues} déjà présentes en base</li>
              {d.doublonsFichier > 0 && (
                <li>{d.doublonsFichier} doublons à l&apos;intérieur du fichier</li>
              )}
              {d.refuses > 0 && <li>{d.refuses} refusées par le CMS</li>}
              {d.rejets.length > 0 && (
                <li>
                  Lignes sans adresse valide (
                  {d.rejets.map((r) => r.ligne).join(", ")})
                </li>
              )}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

/* --------------------------------------------------------------------------
   Dernières inscriptions
   -------------------------------------------------------------------------- */

function Derniers({ t }: { t: Tableau }) {
  const vingt = t.derniers.slice(0, 20);

  return (
    <section style={s(CARTE)}>
      <h2 style={s(TITRE_SECTION)}>Dernières inscriptions</h2>
      <p style={s(AIDE)}>Les vingt plus récentes.</p>

      {/* Le tableau déborde sur téléphone : il défile dans son cadre plutôt que
          d'étirer la page entière. */}
      <div style={s("overflow-x:auto;")}>
        <table style={s("width:100%; border-collapse:collapse; font-size:13.5px;")}>
          <thead>
            <tr>
              {["Adresse", "Inscrite le", "Statut"].map((c) => (
                <th
                  key={c}
                  style={s("text-align:left; padding:8px 10px; border-bottom:1px solid var(--bordure); font-size:12px; font-weight:700; letter-spacing:.04em; text-transform:uppercase; color:var(--tertiaire); white-space:nowrap;")}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {vingt.map((a) => (
              <tr key={a.id}>
                <td style={s("padding:9px 10px; border-bottom:1px solid var(--bordure-claire); color:var(--texte-2);")}>
                  {a.email}
                </td>
                <td style={s("padding:9px 10px; border-bottom:1px solid var(--bordure-claire); color:var(--tertiaire); white-space:nowrap;")}>
                  {a.date_created
                    ? new Date(a.date_created).toLocaleString("fr-FR", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })
                    : "—"}
                </td>
                <td style={s("padding:9px 10px; border-bottom:1px solid var(--bordure-claire); white-space:nowrap;")}>
                  <span
                    style={sx("display:inline-block; padding:2px 9px; border-radius:999px; font-size:11.5px; font-weight:700;", {
                      background: a.plan_sent ? "var(--bordure-claire)" : "var(--jaune-clair)",
                      color: a.plan_sent ? "var(--tertiaire)" : "var(--jaune-texte)",
                    })}
                  >
                    {a.plan_sent ? "servi" : "en attente"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
