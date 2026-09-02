/**
 * L'accès à la liste de diffusion, côté backoffice.
 *
 * La lecture passe par `ADMIN_TOKEN` et non par `APP_TOKEN` : le jeton du
 * formulaire public n'a le droit que d'écrire (il reçoit un 403 en lecture), et
 * c'est très bien ainsi — la clé qui traîne dans le chemin d'une page ouverte
 * ne doit pas pouvoir exfiltrer la liste.
 *
 * L'adresse du CMS vient de `lib/cms` comme partout ailleurs : elle était ici
 * en dur, ce qui faisait de cette section la seule à survivre à un
 * `DIRECTUS_URL` mal renseigné — et donnait en production le tableau le plus
 * trompeur qui soit, une moitié de backoffice en panne et l'autre debout.
 */
import { collection } from "@/lib/cms";

const CMS = collection("yombal_register");

const DELAI_MS = 15_000;

/* Directus plafonne une réponse à ce qu'on lui demande ; on pagine par tranches
   de mille plutôt que de réclamer `limit=-1`, qui ferait tenir toute la liste
   en mémoire de l'instance et du CMS en même temps. */
const PAGE = 1000;

/* Directus refuse un lot d'écriture trop gros. Deux cents lignes passent
   confortablement sous la limite de taille de requête. */
const LOT_ECRITURE = 200;

export type Abonne = {
  id: number;
  email: string;
  date_created: string | null;
  plan_sent: boolean;
};

function jeton(): string {
  const cle = process.env.ADMIN_TOKEN;
  if (!cle) throw new Error("ADMIN_TOKEN absent : accès au CMS impossible.");
  return cle;
}

async function appeler(
  chemin: string,
  options: RequestInit = {},
): Promise<unknown> {
  const reponse = await fetch(`${CMS}${chemin}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${jeton()}`,
      ...options.headers,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(DELAI_MS),
  });

  if (!reponse.ok) {
    const detail = await reponse.text().catch(() => "");
    throw new Error(`CMS ${reponse.status} — ${detail.slice(0, 200)}`);
  }

  // Directus répond 204 sans corps sur certaines écritures.
  if (reponse.status === 204) return null;
  return reponse.json();
}

const lignes = (brut: unknown): Abonne[] =>
  ((brut as { data?: Abonne[] } | null)?.data ?? []) as Abonne[];

/** Le tableau de bord : trois nombres et la courbe des sept derniers jours. */
export type Tableau = {
  total: number;
  servis: number;
  enAttente: number;
  parJour: { jour: string; nombre: number }[];
  derniers: Abonne[];
};

export async function tableau(): Promise<Tableau> {
  /* `filter_count` plutôt qu'un `aggregate` : il vient avec la page de données
     qu'on demande de toute façon, ce qui fait une requête de moins. */
  const [tout, faits, recents] = await Promise.all([
    appeler("?limit=1&meta=filter_count"),
    appeler("?limit=1&meta=filter_count&filter[plan_sent][_eq]=true"),
    appeler("?limit=200&sort=-id&fields=id,email,date_created,plan_sent"),
  ]);

  const compte = (brut: unknown) =>
    (brut as { meta?: { filter_count?: number } } | null)?.meta?.filter_count ?? 0;

  const total = compte(tout);
  const servis = compte(faits);
  const derniers = lignes(recents);

  /* La courbe est calculée sur les deux cents dernières inscriptions déjà
     chargées, pas par sept requêtes d'agrégat. Sur une liste qui grossit de
     quelques dizaines par jour, la fenêtre couvre largement la semaine ; si le
     rythme s'emballe au point de la dépasser, la courbe le montrera en
     saturant, ce qui est le bon signal. */
  const jours: { jour: string; nombre: number }[] = [];
  for (let recul = 6; recul >= 0; recul--) {
    const date = new Date();
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - recul);
    const jour = date.toISOString().slice(0, 10);
    jours.push({
      jour,
      nombre: derniers.filter((a) => a.date_created?.startsWith(jour)).length,
    });
  }

  return { total, servis, enAttente: total - servis, parJour: jours, derniers };
}

/**
 * Le seul nombre d'adresses encore en attente d'envoi.
 *
 * Le menu de flanc l'affiche sur toutes les pages : il lui faut ce compte-là
 * et rien d'autre, sans payer la lecture des deux cents dernières inscriptions
 * que fait `tableau`.
 */
export async function fileEnAttente(): Promise<number> {
  const brut = await appeler(
    "?limit=1&meta=filter_count&filter[plan_sent][_eq]=false",
  );
  return (
    (brut as { meta?: { filter_count?: number } } | null)?.meta?.filter_count ?? 0
  );
}

/** Les adresses encore en attente, par tranche, pour l'envoi de campagne. */
export async function trancheEnAttente(taille: number): Promise<Abonne[]> {
  const brut = await appeler(
    `?limit=${taille}&sort=id&fields=id,email&filter[plan_sent][_eq]=false`,
  );
  // Une ligne sans adresse ne peut rien recevoir et bloquerait la file en
  // restant éternellement « en attente » : on la sert pour l'écarter.
  return lignes(brut).filter((a) => typeof a.email === "string" && a.email);
}

/** Toutes les adresses connues, en minuscules — le filtre anti-doublon. */
export async function adressesConnues(): Promise<Set<string>> {
  const connues = new Set<string>();
  for (let page = 1; ; page++) {
    const brut = await appeler(`?limit=${PAGE}&page=${page}&fields=email`);
    const paquet = lignes(brut);
    for (const a of paquet) if (a.email) connues.add(a.email.toLowerCase());
    if (paquet.length < PAGE) return connues;
  }
}

/**
 * Insère des adresses neuves. L'appelant a déjà retiré les doublons connus,
 * mais la contrainte d'unicité peut toujours parler : deux lignes identiques
 * dans le même CSV, ou une inscription arrivée par le formulaire entre la
 * lecture et l'écriture. Un lot refusé est alors rejoué ligne à ligne, pour ne
 * pas perdre les 199 adresses valides à cause d'une seule.
 */
export async function ajouter(emails: string[]): Promise<{
  ajoutes: number;
  ignores: number;
}> {
  let ajoutes = 0;
  let ignores = 0;

  for (let i = 0; i < emails.length; i += LOT_ECRITURE) {
    const lot = emails.slice(i, i + LOT_ECRITURE);
    try {
      await appeler("", {
        method: "POST",
        body: JSON.stringify(lot.map((email) => ({ email }))),
      });
      ajoutes += lot.length;
    } catch {
      for (const email of lot) {
        try {
          await appeler("", { method: "POST", body: JSON.stringify({ email }) });
          ajoutes++;
        } catch {
          ignores++;
        }
      }
    }
  }

  return { ajoutes, ignores };
}

/** Sort des adresses de la file d'envoi (ou les y remet). */
export async function marquer(ids: number[], servi: boolean): Promise<void> {
  for (let i = 0; i < ids.length; i += LOT_ECRITURE) {
    await appeler("", {
      method: "PATCH",
      body: JSON.stringify({
        keys: ids.slice(i, i + LOT_ECRITURE),
        data: { plan_sent: servi },
      }),
    });
  }
}

/**
 * Remet toute la liste en attente, pour lancer une campagne suivante.
 *
 * `plan_sent` est un booléen unique et non un journal par campagne : il dit
 * « a reçu l'envoi en cours », pas « a reçu tel message ». Réarmer est donc
 * l'acte explicite qui ouvre une nouvelle campagne — d'où la confirmation
 * réclamée côté interface.
 */
export async function rearmer(): Promise<number> {
  let remis = 0;
  for (;;) {
    const brut = await appeler(
      `?limit=${PAGE}&fields=id&filter[plan_sent][_eq]=true`,
    );
    const paquet = lignes(brut);
    if (!paquet.length) return remis;
    await marquer(
      paquet.map((a) => a.id),
      false,
    );
    remis += paquet.length;
  }
}
