#!/usr/bin/env node
/**
 * Crée (ou complète) la collection `yombal_signalement` dans Directus.
 *
 * Le script est **idempotent** : il relit ce qui existe avant d'écrire, ne
 * recrée jamais un champ déjà présent et ne touche à aucune donnée. On peut
 * donc le rejouer après avoir ajouté un champ à la liste ci-dessous, sur une
 * instance déjà en production.
 *
 *   node --env-file=.env scripts/directus-signalements.mjs
 *
 * Variables lues :
 *   DIRECTUS_URL            l'instance (défaut : le CMS du projet)
 *   DIRECTUS_ADMIN_TOKEN    un jeton **administrateur** (à défaut : ADMIN_TOKEN)
 *   DIRECTUS_POLICY_ID      facultatif — la police (Directus 11) ou le rôle
 *                           (Directus 10) du formulaire public, à qui accorder
 *                           les droits d'écriture. Sans elle, le script se
 *                           contente d'imprimer la liste des droits à cocher.
 *
 * Le jeton d'administration n'est jamais journalisé.
 */

const URL_CMS = (
  process.env.DIRECTUS_URL || "https://cms.communautesenegalaise.com"
).replace(/\/+$/, "");

const JETON = process.env.DIRECTUS_ADMIN_TOKEN || process.env.ADMIN_TOKEN;

const COLLECTION = "yombal_signalement";
const DOSSIER = "yombal-signalements";

/* Les mêmes listes que le formulaire (`src/lib/signalement.ts`). Elles sont
   recopiées ici plutôt qu'importées : ce script tourne hors du bundle Next,
   sans TypeScript ni résolution d'alias. Si l'une bouge, bouger l'autre — le
   `README` le rappelle. */
const REGIONS = [
  "Dakar", "Diourbel", "Fatick", "Kaffrine", "Kaolack", "Kédougou", "Kolda",
  "Louga", "Matam", "Saint-Louis", "Sédhiou", "Tambacounda", "Thiès",
  "Ziguinchor", "Hors du Sénégal",
];

const SECTEURS = [
  "Alimentation", "Énergie et carburant", "Eau et électricité",
  "Télécommunications", "Transport", "Santé", "Éducation",
  "Logement et immobilier", "Banque et finance", "Commerce et distribution",
  "Service public et administration", "Autre",
];

const STATUTS = [
  ["nouveau", "Nouveau"],
  ["en_verification", "En vérification"],
  ["documente", "Documenté"],
  ["transmis", "Transmis aux autorités"],
  ["classe", "Classé sans suite"],
  ["rejete", "Rejeté"],
];

const choix = (valeurs) =>
  valeurs.map((v) =>
    Array.isArray(v) ? { text: v[1], value: v[0] } : { text: v, value: v },
  );

/**
 * Les champs, dans l'ordre où ils apparaîtront dans le backoffice.
 *
 * `public` marque ceux que le formulaire a le droit d'écrire : ils forment la
 * liste des permissions de création accordée au jeton public. Tout ce qui n'y
 * est pas (statut, suivi, notes internes) reste la main du backoffice.
 */
const CHAMPS = [
  {
    field: "reference",
    type: "string",
    public: true,
    schema: { is_unique: true, is_nullable: false, max_length: 16 },
    meta: {
      interface: "input",
      readonly: true,
      width: "half",
      note: "Référence remise au signalant. Sert d'accusé de réception et de clé de suivi auprès des autorités.",
    },
  },
  {
    field: "statut",
    type: "string",
    schema: { default_value: "nouveau", max_length: 32 },
    meta: {
      interface: "select-dropdown",
      options: { choices: choix(STATUTS) },
      display: "labels",
      display_options: {
        choices: [
          { text: "Nouveau", value: "nouveau", foreground: "#FFFFFF", background: "#8A8D87" },
          { text: "En vérification", value: "en_verification", foreground: "#0A0A0A", background: "#FDC003" },
          { text: "Documenté", value: "documente", foreground: "#FFFFFF", background: "#00783A" },
          { text: "Transmis aux autorités", value: "transmis", foreground: "#FFFFFF", background: "#00602E" },
          { text: "Classé sans suite", value: "classe", foreground: "#FFFFFF", background: "#8A8D87" },
          { text: "Rejeté", value: "rejete", foreground: "#FFFFFF", background: "#E00810" },
        ],
      },
      width: "half",
    },
  },
  {
    field: "produit",
    type: "string",
    public: true,
    schema: { is_nullable: false, max_length: 160 },
    meta: {
      interface: "input",
      required: true,
      note: "Produit, marchandise ou service visé. Saisie libre : aucun secteur, aucune enseigne n'est exclu du dispositif.",
    },
  },
  {
    field: "secteur",
    type: "string",
    public: true,
    schema: { max_length: 64 },
    meta: {
      interface: "select-dropdown",
      options: { choices: choix(SECTEURS), allowOther: true },
      width: "half",
      note: "Sert à orienter le dossier vers l'autorité compétente.",
    },
  },
  {
    field: "marque",
    type: "string",
    public: true,
    schema: { max_length: 160 },
    meta: {
      interface: "input",
      width: "half",
      note: "Marque, enseigne, entreprise ou service concerné — public comme privé. Facultatif.",
    },
  },
  {
    field: "anonyme",
    type: "boolean",
    public: true,
    schema: { default_value: false, is_nullable: false },
    meta: {
      interface: "boolean",
      width: "half",
      note: "Le signalant a choisi de ne transmettre ni localité ni contact.",
    },
  },
  {
    field: "region",
    type: "string",
    public: true,
    schema: { max_length: 64 },
    meta: {
      interface: "select-dropdown",
      options: { choices: choix(REGIONS) },
      width: "half",
      note: "Vide si le signalement est anonyme.",
    },
  },
  {
    field: "commune",
    type: "string",
    public: true,
    schema: { max_length: 120 },
    meta: { interface: "input", width: "half", note: "Commune ou quartier, en saisie libre. Facultatif." },
  },
  {
    field: "contact",
    type: "string",
    public: true,
    schema: { max_length: 160 },
    meta: {
      interface: "input",
      width: "half",
      note: "Donnée personnelle : ne quitte le CMS que si l'autorité saisie en a besoin, et jamais en publication.",
    },
  },
  {
    field: "description",
    type: "text",
    public: true,
    meta: {
      interface: "input-multiline",
      note: "Le récit du signalant. Vide si tout a été dit en note vocale.",
    },
  },
  {
    field: "note_vocale",
    type: "uuid",
    public: true,
    fichier: true,
    meta: {
      special: ["file"],
      interface: "file",
      width: "half",
      note: "Note vocale enregistrée depuis le navigateur. Le wolof et les langues parlées passent mal à l'écrit : elle vaut souvent mieux qu'un texte.",
    },
  },
  {
    field: "note_vocale_duree",
    type: "integer",
    public: true,
    meta: {
      interface: "input",
      options: { suffix: "s" },
      width: "half",
      note: "Durée en secondes, pour trier la file sans ouvrir chaque fichier.",
    },
  },
  {
    field: "photo_1",
    type: "uuid",
    public: true,
    fichier: true,
    meta: { special: ["file"], interface: "file-image", width: "half" },
  },
  {
    field: "photo_2",
    type: "uuid",
    public: true,
    fichier: true,
    meta: { special: ["file"], interface: "file-image", width: "half" },
  },
  {
    field: "date_created",
    type: "timestamp",
    schema: {},
    meta: {
      special: ["date-created"],
      interface: "datetime",
      readonly: true,
      hidden: true,
      width: "half",
    },
  },
  {
    field: "date_updated",
    type: "timestamp",
    schema: {},
    meta: {
      special: ["date-updated"],
      interface: "datetime",
      readonly: true,
      hidden: true,
      width: "half",
    },
  },
  {
    field: "transmis_a",
    type: "string",
    schema: { max_length: 200 },
    meta: {
      interface: "input",
      width: "half",
      note: "Autorité destinataire : la trace de la transmission fait partie du dossier.",
    },
  },
  {
    field: "date_transmission",
    type: "timestamp",
    meta: { interface: "datetime", width: "half" },
  },
  {
    field: "note_interne",
    type: "text",
    meta: {
      interface: "input-multiline",
      note: "Vérifications faites, pièces manquantes, suites données. Jamais public.",
    },
  },
];

/* ------------------------------------------------------------------ outils */

function sortir(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

async function api(chemin, options = {}) {
  const reponse = await fetch(`${URL_CMS}${chemin}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${JETON}`,
      ...options.headers,
    },
  });

  if (reponse.status === 204) return null;

  const corps = await reponse.json().catch(() => null);
  if (!reponse.ok) {
    const erreur = new Error(
      corps?.errors?.[0]?.message || `HTTP ${reponse.status}`,
    );
    erreur.statut = reponse.status;
    erreur.code = corps?.errors?.[0]?.extensions?.code ?? null;
    throw erreur;
  }
  return corps?.data ?? null;
}

/** Un GET dont l'absence n'est pas une erreur : Directus répond 403 ou 404. */
async function lire(chemin) {
  try {
    return await api(chemin);
  } catch (erreur) {
    if (erreur.statut === 403 || erreur.statut === 404) return null;
    throw erreur;
  }
}

const fait = (texte) => console.log(`  ✓ ${texte}`);
const deja = (texte) => console.log(`  · ${texte}`);

/* ------------------------------------------------------------------ étapes */

async function assurerCollection() {
  if (await lire(`/collections/${COLLECTION}`)) {
    deja(`collection ${COLLECTION} déjà présente`);
    return;
  }

  /* La clé primaire est un UUID et non un compteur : l'identifiant d'un
     signalement se retrouve dans des URL de backoffice et dans des échanges
     avec des tiers, il ne doit pas laisser deviner le volume reçu ni permettre
     de parcourir les dossiers voisins. */
  await api("/collections", {
    method: "POST",
    body: JSON.stringify({
      collection: COLLECTION,
      schema: {},
      meta: {
        icon: "campaign",
        color: "#00783A",
        note: "Signalements citoyens. Collectés, documentés puis transmis aux autorités compétentes, sans distinction de secteur, de marque, d'entreprise ou de service, public comme privé.",
        display_template: "{{reference}} — {{produit}}",
        sort_field: null,
        archive_field: "statut",
        archive_value: "classe",
        unarchive_value: "nouveau",
      },
      fields: [
        {
          field: "id",
          type: "uuid",
          meta: { hidden: true, readonly: true, interface: "input", special: ["uuid"] },
          schema: { is_primary_key: true, length: 36, has_auto_increment: false },
        },
      ],
    }),
  });
  fait(`collection ${COLLECTION} créée`);
}

async function assurerChamps() {
  const existants = new Set(
    ((await lire(`/fields/${COLLECTION}`)) ?? []).map((c) => c.field),
  );

  for (const champ of CHAMPS) {
    if (existants.has(champ.field)) {
      deja(`champ ${champ.field}`);
      continue;
    }
    const { public: _p, fichier: _f, ...definition } = champ;
    await api(`/fields/${COLLECTION}`, {
      method: "POST",
      body: JSON.stringify(definition),
    });
    fait(`champ ${champ.field}`);
  }
}

/**
 * Les champs fichier ont besoin d'une relation explicite vers
 * `directus_files` : `special: ["file"]` règle l'affichage, pas la clé
 * étrangère. Sans elle, le backoffice montre un UUID nu et l'aperçu reste vide.
 */
async function assurerRelations() {
  const existantes = new Set(
    ((await lire(`/relations/${COLLECTION}`)) ?? []).map((r) => r.field),
  );

  for (const champ of CHAMPS.filter((c) => c.fichier)) {
    if (existantes.has(champ.field)) {
      deja(`relation ${champ.field} → directus_files`);
      continue;
    }
    await api("/relations", {
      method: "POST",
      body: JSON.stringify({
        collection: COLLECTION,
        field: champ.field,
        related_collection: "directus_files",
        /* Un fichier effacé de la médiathèque vide le champ au lieu de faire
           disparaître le signalement entier. */
        schema: { on_delete: "SET NULL" },
      }),
    });
    fait(`relation ${champ.field} → directus_files`);
  }
}

/** Le dossier de médiathèque où atterrissent photos et notes vocales. */
async function assurerDossier() {
  const trouves = await lire(
    `/folders?filter[name][_eq]=${encodeURIComponent(DOSSIER)}&limit=1`,
  );
  if (trouves?.length) {
    deja(`dossier ${DOSSIER} (${trouves[0].id})`);
    return trouves[0].id;
  }
  const cree = await api("/folders", {
    method: "POST",
    body: JSON.stringify({ name: DOSSIER }),
  });
  fait(`dossier ${DOSSIER} (${cree.id})`);
  return cree.id;
}

/**
 * Ce que le jeton public a le droit de relire sur un signalement.
 *
 * Deux besoins s'y rejoignent. Directus renvoie la ligne qu'il vient de créer
 * et refuserait la réponse d'un jeton en écriture seule : `id` et `reference`
 * sont là pour ça. Le reste sert le suivi public (`/suivi`), qui cherche un
 * dossier par sa référence et n'affiche que son avancement.
 *
 * Cette liste est le plafond de ce qu'une référence peut ouvrir : ni le récit,
 * ni les pièces, ni la localité, ni le contact. Elle doit rester alignée sur
 * `CHAMPS_SUIVI` dans `src/lib/signalements.ts` — demander là-bas un champ
 * absent d'ici vaut un 403.
 */
const LISIBLES = [
  "id",
  "reference",
  "statut",
  "produit",
  "date_created",
  "date_updated",
  "transmis_a",
  "date_transmission",
];

const memesChamps = (a, b) =>
  Array.isArray(a) &&
  a.length === b.length &&
  [...a].sort().join() === [...b].sort().join();

/**
 * Accorde au formulaire public le strict nécessaire : créer une ligne, créer
 * un fichier, et relire les seuls champs de `LISIBLES`.
 *
 * Directus 11 attache les permissions à une **police**, Directus 10 à un
 * **rôle** : le script lit la version et remplit le bon champ.
 */
async function assurerPermissions(cible) {
  const info = await lire("/server/info");
  const version = info?.version ?? "";
  const majeure = Number.parseInt(version, 10);
  const cle = Number.isFinite(majeure) && majeure < 11 ? "role" : "policy";

  const publics = CHAMPS.filter((c) => c.public).map((c) => c.field);

  const voulues = [
    { collection: COLLECTION, action: "create", fields: publics },
    { collection: COLLECTION, action: "read", fields: LISIBLES },
    { collection: "directus_files", action: "create", fields: ["*"] },
    { collection: "directus_files", action: "read", fields: ["id"] },
  ];

  const existantes =
    (await lire(
      `/permissions?filter[${cle}][_eq]=${cible}&limit=200&fields=id,collection,action,fields`,
    )) ?? [];

  for (const permission of voulues) {
    const deja_la = existantes.find(
      (p) =>
        p.collection === permission.collection && p.action === permission.action,
    );

    if (deja_la) {
      /* Une permission posée par une version antérieure du script porte une
         liste de champs plus courte — la lecture s'y limitait à `id` et
         `reference`, avant que le suivi public n'existe. La reconnaître comme
         « déjà là » laisserait le suivi en 403 sur une installation qui a
         pourtant rejoué le script : les champs sont donc comparés, et
         rectifiés au besoin. */
      if (memesChamps(deja_la.fields, permission.fields)) {
        deja(`droit ${permission.action} sur ${permission.collection}`);
        continue;
      }
      await api(`/permissions/${deja_la.id}`, {
        method: "PATCH",
        body: JSON.stringify({ fields: permission.fields }),
      });
      fait(
        `droit ${permission.action} sur ${permission.collection} (champs mis à jour)`,
      );
      continue;
    }

    await api("/permissions", {
      method: "POST",
      body: JSON.stringify({
        [cle]: cible,
        ...permission,
        permissions: {},
        validation: {},
      }),
    });
    fait(`droit ${permission.action} sur ${permission.collection}`);
  }

  return { cle, version };
}

/* ------------------------------------------------------------------- main */

async function main() {
  if (!JETON) {
    sortir(
      "DIRECTUS_ADMIN_TOKEN (ou ADMIN_TOKEN) absent.\n" +
        "  Rejouer avec : node --env-file=.env scripts/directus-signalements.mjs",
    );
  }

  console.log(`\nDirectus : ${URL_CMS}`);
  console.log(`Collection : ${COLLECTION}\n`);

  try {
    await assurerCollection();
    await assurerChamps();
    await assurerRelations();
    const dossier = await assurerDossier();

    const cible = process.env.DIRECTUS_POLICY_ID;
    if (cible) {
      console.log("\nDroits du formulaire public :");
      const { cle } = await assurerPermissions(cible);
      console.log(`  (attachés à la ${cle} ${cible})`);
    }

    console.log("\n✓ Schéma en place.\n");
    console.log("À reporter dans .env :");
    console.log(`  DIRECTUS_DOSSIER_SIGNALEMENTS=${dossier}`);

    if (!cible) {
      console.log(
        "\nDroits restant à accorder au jeton public (Réglages → Accès), " +
          "sans quoi le formulaire recevra des 403 :",
      );
      console.log(`  • ${COLLECTION} : création, limitée aux champs`);
      console.log(
        `      ${CHAMPS.filter((c) => c.public).map((c) => c.field).join(", ")}`,
      );
      console.log(`  • ${COLLECTION} : lecture, limitée aux champs`);
      console.log(`      ${LISIBLES.join(", ")}`);
      console.log(
        "      (ces champs-là et pas un de plus : ce sont ceux qu'une\n" +
          "       référence ouvre sur /suivi. Ni récit, ni pièces, ni contact.)",
      );
      console.log("  • directus_files : création, ET LECTURE de id");
      console.log(
        "      (la lecture des fichiers n'est pas un confort : sans elle,\n" +
          "       Directus accepte le téléversement puis répond 204 sans corps,\n" +
          "       l'identifiant n'arrive jamais et la photo reste orpheline.)",
      );
      console.log(
        "\n  (ou rejouer ce script avec DIRECTUS_POLICY_ID=<id de la police publique>)",
      );
    }
    console.log("");
  } catch (erreur) {
    sortir(`${erreur.message}${erreur.code ? ` (${erreur.code})` : ""}`);
  }
}

main();
