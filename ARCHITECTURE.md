# Architecture et stack — Yombal

Document d'entrée pour quelqu'un qui reprend le code. Il décrit **ce qui
existe aujourd'hui dans le dépôt**, pas ce qui est prévu ; la dernière section
sépare explicitement les deux.

Le `README.md` explique comment faire tourner le projet et détaille le
fonctionnement de chaque écran. Ce document-ci explique **pourquoi** le projet
est bâti ainsi et où se trouve quoi.

---

## 1. En un coup d'œil

Yombal est une plateforme citoyenne de suivi des prix au Sénégal : un visiteur
signale un prix abusif avec photo et localité, le dossier est vérifié puis
transmis à l'autorité compétente, et le signalant suit son avancement avec une
référence. Autour de ce noyau vivent une page d'attente, des pages de campagne
et un backoffice.

| Couche | Choix | Version |
| --- | --- | --- |
| Framework | Next.js, App Router | `^15.5.24` |
| UI | React | `^19.1.9` |
| Langage | TypeScript, `strict: true` | `^5.9.2` |
| Styles | Variables CSS dans `globals.css` + styles en ligne | — |
| Outil CSS | Tailwind v4 via PostCSS (présent, peu utilisé) | `^4.1.13` |
| Persistance | Directus, en SaaS externe | — |
| Courriel | Resend, API REST | — |
| Exécution | Node.js (`runtime = "nodejs"` sur les routes) | — |

**Aucune autre dépendance d'exécution.** `package.json` ne déclare que `next`,
`react` et `react-dom`. Pas d'ORM, pas de client HTTP, pas de bibliothèque de
formulaires, pas de bibliothèque d'authentification, pas de SDK Resend ni
Directus. C'est délibéré : voir §2.

---

## 2. Les trois décisions structurantes

### 2.1 Pas de base de données en propre — Directus fait office de base

Le projet n'héberge ni Postgres ni Prisma. Il parle en HTTP à une instance
Directus ( par défaut, réglable par
`DIRECTUS_URL`), qui tient les tables, les fichiers et les droits.

Ce que cela achète : pas de migration à jouer au déploiement, pas de pool de
connexions, un stockage de fichiers déjà en place, et une interface
d'administration des référentiels sans l'écrire.

Ce que cela coûte : chaque lecture est un aller-retour réseau, il n'y a pas de
jointure, et **les droits sont définis hors du dépôt** — dans Directus. Un bug
de droits ne se voit donc pas dans le code. C'est la cause la plus fréquente de
panne en production, d'où les explications minutieuses dans `.env.example`.

### 2.2 Pas de SDK — `fetch` partout

Resend et Directus sont appelés par un `fetch` direct, avec `AbortSignal` pour
le délai. Un `POST` JSON ne justifie pas une dépendance, et chaque dépendance
ajoutée au bundle est du temps de chargement sur une connexion mobile
sénégalaise, qui est le terrain réel de ce projet.

### 2.3 Le code est en français

Noms de fichiers, de modules, de fonctions, de variables, de types, et
commentaires. `signalement`, `abonnes`, `limite-debit`, `chemin`, `etats`,
`autorise()`, `echapper()`. Les seuls mots anglais sont ceux imposés par le
framework (`page.tsx`, `layout.tsx`, `route.ts`, `"use client"`).

La raison est opérationnelle : le vocabulaire du domaine est celui du cahier des
charges et des échanges avec les autorités — « signalement », « modération »,
« transmis », « classé sans suite ». Traduire deux fois par jour entre le code
et le métier produit des contresens. **Suivre cette convention.**

Les commentaires, eux, expliquent le *pourquoi* et pas le *quoi*. Beaucoup
documentent un piège rencontré en production. Ne pas les élaguer pour faire
propre : ils sont le journal des décisions.

---

## 3. Arborescence

```
src/
  app/          routage Next (un dossier = une URL)
  components/   tout ce qui rend du JSX
  lib/          données, types, logique, accès réseau
scripts/        outillage hors bundle (schéma Directus)
public/assets/  images et PDF servis tels quels
POC/            maquettes Claude Design d'origine — référence, pas du code vivant
```

La règle qui compte est celle de `src/lib` :

| Sous-ensemble | Importable depuis le navigateur ? | Exemples |
| --- | --- | --- |
| Données et fonctions pures | **oui** — importé des deux côtés | `signalement.ts`, `suivi.ts`, `admin/etats.ts`, `admin/chemin.ts` |
| Accès serveur (jetons, CMS) | **non** — jamais dans un composant client | `signalements.ts`, `cms.ts`, `courriel.ts`, `admin/*.ts` |
| Navigateur uniquement | **oui** — API DOM | `photo.ts` |

Le partage de vocabulaire entre les deux mondes (listes fermées, limites,
libellés de statut) vit dans les modules purs, importés par le formulaire *et*
par la route qui le reçoit. Les deux valident donc contre la même liste.

Un fichier `"use server"` ne peut exporter que des fonctions asynchrones : c'est
pourquoi les types d'état des formulaires vivent dans `lib/inscription.ts` et
`lib/admin/etats.ts`, et non à côté des actions qui les renvoient.

Aujourd'hui : **24 composants clients** (`"use client"`) et **2 fichiers
d'actions serveur** (`src/app/actions.ts`, `src/app/yombal-admin/actions.ts`).
Le reste est rendu sur le serveur.

---

## 4. Les surfaces

### Public

| Route | Rôle |
| --- | --- |
| `/` | Page d'attente **ou** prototype, selon `COMING_SOON`. `force-dynamic` |
| `/poc` | Le prototype à sept écrans, toujours joignable. `noindex` |
| `/signaler` | Le formulaire de signalement citoyen |
| `/suivi` | Recherche d'un dossier par sa référence |
| `/sondel` | Veille de campagne (« Le retour de Sondel »). `force-dynamic` |
| `/annonces` | Tableau de suivi des annonces gouvernementales. `force-dynamic` |
| `/bilan` | Bilan de mobilisation |
| `/memorandum` | Le mémorandum de campagne |
| `/cgu`, `/confidentialite`, `/mentions-legales` | Pages légales |

### API

| Route | Pourquoi une route et pas une action serveur |
| --- | --- |
| `POST /api/signalement` | Les actions serveur plafonnent le corps à 1 Mo ; deux photos et une note vocale ne passeraient pas. La route lit le `multipart/form-data` tel quel |
| `POST /api/suivi` | En `POST` et non `GET` : une référence dans l'URL finirait dans les journaux de l'hébergeur, l'historique du navigateur et l'en-tête `referer`. C'est la seule clé d'un dossier, y compris anonyme |

### Backoffice

Monté sous `/yombal-admin`. **Le chemin est écrit une seule fois**, dans
`src/lib/admin/chemin.ts` — mais cette constante ne pilote pas le routage : Next
lit l'arborescence. Si elle change, renommer aussi le dossier `src/app/yombal-admin`.

| Route | Rôle |
| --- | --- |
| `/yombal-admin` | Tableau de bord : compteurs par statut, croisement par secteur |
| `/yombal-admin/signalements` | La file : liste paginée (20), dossier, changement de statut |
| `/yombal-admin/abonnes` | Liste de diffusion : import CSV, file d'envoi, marquage |
| `/yombal-admin/fichier/[id]` | Relais vers les pièces jointes — **vérifie la session avant d'aller les chercher au CMS** |

Tout le backoffice est `force-dynamic` et en `noindex`.

---

## 5. Modèle de données

Deux collections Directus. Il n'y en a pas d'autres.

### `yombal_register` — liste de diffusion

Une adresse par ligne, contrainte d'unicité sur `email` (sans elle, Directus
accepte les doublons et le visiteur reçoit une seconde confirmation). Le code
reconnaît le rejet d'unicité par son code Directus `RECORD_NOT_UNIQUE` et le
traduit en « déjà inscrite » plutôt qu'en erreur.

### `yombal_signalement` — les dossiers citoyens

Les champs envoyés par le formulaire sont nommés une seule fois, dans `CHAMPS`
(`src/lib/signalement.ts`) : `produit`, `secteur`, `marque`, `region`,
`commune`, `description`, `contact`, `anonyme`, `photos`, `audio` et
`audio_duree` — les fichiers étant des relations vers `directus_files`. S'y
ajoutent, tenus côté CMS : `reference`, `statut`, `transmis_a`,
`date_transmission`, `date_created`, `date_updated`.

`CHAMPS` porte aussi `leurre: "site"` : un champ invisible et hors du parcours
au clavier, qu'un humain ne remplit jamais et qu'un robot remplit. Le même
procédé protège le formulaire d'inscription.

**La référence** est tirée dans un alphabet sans caractères ambigus
(`23456789ABCDEFGHJKMNPQRSTVWXYZ` — ni `0`/`O`, ni `1`/`I`/`L`), préfixe `SG`,
8 caractères, soit ~6,5 × 10¹¹ combinaisons. Elle est recopiée à la main depuis
un téléphone : c'est la raison de l'alphabet.

**Le cycle de vie** est défini une seule fois, dans `src/lib/suivi.ts`
(`AVANCEMENT`), avec pour chaque statut son libellé, sa couleur, son rang — et
**la phrase montrée au citoyen**, écrite là et pas dans un composant :

| Statut | Libellé public | Rang |
| --- | --- | --- |
| `nouveau` | Reçu | 1 |
| `en_verification` | En vérification | 2 |
| `documente` | Documenté | 3 |
| `transmis` | Transmis aux autorités | 4 |
| `classe` | Classé sans suite | — |
| `rejete` | Non retenu | — |

Les deux issues hors chemin valent `etape: null` : une barre de progression qui
les placerait quelque part mentirait. Ces valeurs sont **aussi** déclarées dans
Directus ; si l'une bouge, bouger l'autre.

---

## 6. Les trois flux

### Inscription à la liste (`/`)

Formulaire client → action serveur `src/app/actions.ts` → `POST` Directus avec
`APP_TOKEN` → Resend envoie la confirmation.

L'envoi du courriel est **secondaire** : s'il échoue ou si `MAIL_EXPEDITEUR` est
absent, l'inscription reste enregistrée et le visiteur reçoit un accusé. On ne
perd pas une adresse parce qu'un service tiers est en panne.

### Signalement (`/signaler`)

1. **Dans le navigateur**, `lib/photo.ts` ré-encode chaque photo via un canevas :
   grand côté 1 600 px, qualité 0,72. Deux effets, le second compte autant que le
   premier — 4-8 Mo tombent à ~300 Ko, **et toutes les métadonnées EXIF
   disparaissent** (GPS au mètre près, modèle et numéro de série de l'appareil).
   Quelqu'un qui a choisi l'anonymat les enverrait sans le savoir.
2. `POST /api/signalement` en `multipart/form-data`.
3. La route vérifie le débit, la taille, nettoie les caractères de contrôle,
   filtre les listes fermées (`REGIONS`, `SECTEURS`) — ce qui n'y figure pas est
   **écarté, pas refusé** : on n'abandonne pas un signalement pour un champ
   annexe.
4. `lib/signalements.ts` téléverse les fichiers, puis écrit la ligne, et renvoie
   la référence.

Le client n'appelle jamais le CMS : le jeton d'écriture ne part jamais dans le
navigateur.

### Suivi (`/suivi`)

`POST /api/suivi` → lecture des **sept champs** que le jeton public peut voir
(`id`, `reference`, `statut`, `produit`, les dates, `transmis_a`) → avancement
rendu. Le récit, les pièces, la localité et le contact restent hors de portée
de ce jeton : une référence devinée ne livrerait rien.

---

## 7. Authentification

**Il n'y a pas de base d'utilisateurs.** Un seul compte, trois variables
d'environnement (`ADMIN_IDENTIFIANT`, `ADMIN_MOT_DE_PASSE`, `ADMIN_SECRET`), et
une session qui tient dans un cookie signé portant sa propre péremption
(8 heures). Le serveur ne retient rien : il vérifie une signature. Cela marche
sur une instance comme sur dix, et survit à un redéploiement.

Détails à ne pas défaire :

- La signature passe par la **Web Crypto** et non `node:crypto`, pour que la
  même implémentation vaille en Node et en périphérie.
- La comparaison des identifiants est à **durée constante** — on compare des
  empreintes de 32 octets, jamais les chaînes.
- Les variables sont **relues à chaque appel**, pas figées au chargement du
  module : une variable changée prend effet au redémarrage, pas au prochain build.
- **Changer `ADMIN_SECRET` déconnecte tout le monde** : c'est la procédure de
  révocation.
- La seule protection contre la force brute est un délai d'une demi-seconde sur
  échec. C'est le mot de passe long et tiré au hasard qui fait le travail.

---

## 8. Sécurité et vie privée

Récapitulatif de ce qui est déjà en place, pour ne pas le retirer par
inadvertance :

| Mesure | Où |
| --- | --- |
| EXIF effacé avant tout envoi | `lib/photo.ts` |
| Garde-fou de débit, 5 envois / 15 min / IP | `lib/limite-debit.ts` |
| Jetons séparés par usage et par droit | `.env.example` |
| Référence jamais dans une URL | `POST /api/suivi` |
| Pièces jointes derrière un relais authentifié | `/yombal-admin/fichier/[id]` |
| Comparaison à durée constante, délai sur échec | `lib/admin/session.ts` |
| Caractères de contrôle retirés des saisies | `api/signalement/route.ts` |
| Échappement du balisage des courriels | `lib/courriel.ts` (`echapper`) |
| Champ leurre à robots sur les deux formulaires | `CHAMPS.leurre` |
| `noindex` sur `/poc` et tout le backoffice | les `layout`/`metadata` concernés |

Quatre jetons Directus **aux droits volontairement distincts** :
`APP_TOKEN` (création seule sur `yombal_register`), `ADMIN_TOKEN` (lecture et
écriture), `SIGNALEMENT_TOKEN` (création de signalements et de fichiers, plus la
lecture des sept champs publics), `DIRECTUS_ADMIN_TOKEN` (le script de schéma
uniquement, jamais l'application). Le jeton du formulaire public ne doit pas
pouvoir lire la liste entière. **Ne pas les fusionner par commodité.**

Le garde-fou de débit est **en mémoire** : l'hébergement fait tourner plusieurs
instances, chacune avec son compteur, et une instance recyclée repart de zéro.
Il arrête la rafale, pas l'envoi méthodique depuis vingt adresses — celui-là,
c'est la modération qui le voit.

---

## 9. Configuration

Toutes les variables sont documentées, avec leurs pièges, dans `.env.example`.
Résumé :

| Variable | Sans elle |
| --- | --- |
| `COMING_SOON` | La racine affiche le prototype |
| `DATE_LANCEMENT` | Décompte sur le 1ᵉʳ octobre 2026 |
| `DIRECTUS_URL` | Repli sur le CMS du projet |
| `APP_TOKEN` | L'inscription échoue |
| `SIGNALEMENT_TOKEN` | Repli sur `APP_TOKEN` |
| `DIRECTUS_DOSSIER_SIGNALEMENTS` | Les fichiers arrivent à la racine de la médiathèque |
| `RESEND_API_KEY`, `MAIL_EXPEDITEUR` | Aucun courriel ne part ; les inscriptions sont gardées |
| `ADMIN_*` | Le backoffice refuse la connexion et nomme la variable manquante |
| `ADMIN_TOKEN` | Le backoffice ne lit rien |

Deux pièges qui ne produisent **aucune erreur visible** :

1. `MAIL_EXPEDITEUR` doit rester **entre guillemets**. Un `#` non protégé y est
   lu comme un début de commentaire : la variable vaut la chaîne vide, rien ne
   part, et rien ne le dit.
2. `DIRECTUS_URL` attend **l'origine seule**. Un chemin y produirait des adresses
   en double et un 404 que personne ne rattacherait à la configuration — le cas
   est corrigé et journalisé par `lib/cms.ts` plutôt que subi.

---

## 10. Démarrer

```bash
npm install
cp .env.example .env    # puis renseigner les jetons
npm run dev             # http://localhost:3000
```

Pour créer ou mettre à jour le schéma des signalements dans Directus :

```bash
node --env-file=.env scripts/directus-signalements.mjs
```

Ce script tourne **hors du bundle Next** et ne peut donc pas importer
`src/lib/signalement.ts` : les listes `REGIONS` et `SECTEURS` y sont recopiées.
**Si l'une bouge, bouger l'autre.** C'est la seule duplication assumée du dépôt.

Vérifications avant de pousser :

```bash
npx tsc --noEmit
npm run build
```

> Sur macOS : si `next dev` réclame `lightningcss.darwin-arm64.node`, c'est que
> `node_modules` a été installé sur une autre plateforme. `rm -rf node_modules
> package-lock.json .next && npm install`.

---

## 11. Déploiement

Dépôt : `git@github.com:tonux/yombalco.git`, branche `main`.

La configuration d'hébergement **ne vit pas dans le dépôt** (ni `netlify.toml`,
ni `vercel.json`, ni `Dockerfile`) : elle est réglée dans l'interface de
l'hébergeur.

Deux contraintes que le code respecte déjà et qu'il faut garder en tête :

- **Le système de fichiers est en lecture seule.** Rien ne peut être écrit sur
  le disque — c'est pourquoi les inscriptions vont au CMS et non dans un fichier
  local. `.data` est dans `.gitignore` comme vestige de l'ancienne approche.
- **Rien n'est lu à la compilation.** Les pages qui dépendent d'une variable
  portent `export const dynamic = "force-dynamic"`. Basculer `COMING_SOON` puis
  redémarrer suffit : pas de reconstruction.

---

## 12. Ce qui n'existe pas encore

À lire avant de promettre quoi que ce soit.

**Le prototype n'est pas branché.** Les sept écrans de `/poc` (accueil,
signaler, observatoire, vote, campagne, bilan, modération) tournent sur un jeu
de données fictif déterministe, dans `src/lib/poc/data.ts`, généré par un
LCG à graine fixe. Aucun ne lit le CMS. Ce sont des maquettes fonctionnelles,
pas des fonctionnalités.

**Les écrans de `src/components/poc/` ont leur propre régime de styles.** Ils
viennent d'un portage 1:1 de la maquette Claude Design : les chaînes CSS en
ligne sont conservées telles quelles et converties à l'exécution par
`src/lib/poc/style.ts`. C'est volontaire — cela permet de recomparer avec la
maquette d'origine — mais ce n'est **pas** le modèle à suivre pour du code neuf.
Le reste de l'application utilise les variables CSS de `globals.css`.

**Le backoffice ne couvre pas encore** la file de modération priorisée avec
raccourcis clavier, le pilotage de campagne, le cycle de vote, les
contestations et droits de réponse, ni les exports ouverts. L'orientation
retenue est de confier à Directus les référentiels, les prix homologués, les
comptes et les contenus éditoriaux, et de garder sur mesure les écrans qui sont
des postes de travail.

**À ranger :** le dossier s'appelle encore `samaPanier` et `package.json`
`"sama-panier"`, alors que la plateforme s'appelle Yombal. `Landing
30JPLJP.html` et un `.docx` traînent à la racine.
