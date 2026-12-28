# Yombal — POC

Portage en Next.js du prototype **« POC Yombal v2.dc.html »** (dossier
`POC/`). Les sept écrans, leurs données, leur logique et leurs styles sont repris
de la maquette : le prototype se manipule ici comme dans Claude Design, mais dans
un projet qui peut évoluer.

> **Nouveau sur le projet ?** Lire d'abord [`ARCHITECTURE.md`](ARCHITECTURE.md) :
> la stack, les choix structurants, l'organisation du code, le modèle de données
> et ce qui n'existe pas encore. Ce README-ci décrit le fonctionnement écran par
> écran.

## Démarrer

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000

## Page d'attente

Tant que la plateforme n'est pas ouverte, la racine affiche une page d'attente :
le logo animé, le décompte jusqu'à l'ouverture, un formulaire d'inscription à la
liste de diffusion, et l'appel de septembre cité depuis la publication d'origine
de Momar Assane.

Elle est commandée par une variable d'environnement (voir `.env.example`) :

```bash
COMING_SOON=true   # la racine affiche la page d'attente
COMING_SOON=false  # la racine affiche le prototype
```

La date visée par le décompte se règle de la même façon, sans toucher au code —
elle est lue à chaque requête, comme le drapeau :

```bash
DATE_LANCEMENT=2026-10-01T08:00:00+00:00   # valeur par défaut si absente
```

Les autres variables (`APP_TOKEN`, `RESEND_API_KEY`, `MAIL_EXPEDITEUR`,
`MAIL_REPONSE`) sont décrites dans `.env.example`. Garder `MAIL_EXPEDITEUR`
**entre guillemets** : un `#` non protégé y serait lu comme un début de
commentaire, la variable vaudrait la chaîne vide et aucun courriel ne partirait,
sans la moindre erreur visible.

Le drapeau est lu à **chaque requête** (`export const dynamic = "force-dynamic"`
dans `src/app/page.tsx`) et non figé à la compilation : le basculer puis
redémarrer suffit, sans reconstruire.

Le prototype reste joignable sur **`/poc`** quel que soit le drapeau — l'équipe
peut le montrer sans rouvrir le site. Cette route est en `noindex`.

Deux points à connaître avant la mise en ligne :

- **Le logo** est lu dans `public/assets/images/image.png`. Le fichier n'ayant
  pas de couche alpha, la page d'attente est blanche : l'image s'y pose sans
  tuile ni contour. S'il disparaît, `page.tsx` s'en aperçoit avant le rendu et
  bascule sur le verrouillage typographique — jamais d'image cassée.
- **Les inscriptions** sont envoyées au CMS, en `POST` sur
  `https://cms.communautesenegalaise.com/items/yombal_register`, corps
  `{"email": "…"}`. L'appel porte `Authorization: Bearer $APP_TOKEN` ; sans ce
  jeton l'action échoue et le dit dans les journaux, où le jeton n'apparaît
  jamais. Il lui faut la **création** sur la collection, plus la **lecture** d'au
  moins `id` : Directus relit la ligne qu'il vient d'écrire pour la renvoyer, et
  un jeton en écriture seule verrait sa réponse refusée alors que
  l'enregistrement, lui, a bien eu lieu.

Le formulaire refuse les adresses mal formées et porte un champ leurre (`site`)
auquel les robots répondent — leur envoi reçoit une confirmation mais n'est pas
transmis.

Une inscription neuve déclenche un **courriel de confirmation** (`src/lib/courriel.ts`,
envoyé par Resend) : il accuse réception et annonce le plan d'action. Ni le robot
ni une adresse déjà connue n'en reçoivent.

L'envoi est **secondaire à l'inscription** : `confirmerInscription` ne lève
jamais. Quand on y arrive, l'adresse est déjà au CMS ; un courriel qui ne part
pas est une ligne dans les journaux, pas une erreur affichée à quelqu'un dont
l'inscription a bien été prise. Il est en revanche **attendu** et non lâché en
arrière-plan : l'hébergement fige la fonction dès la réponse rendue, une promesse
encore en vol y serait tuée.

Les doublons sont laissés au CMS : l'action ne relit pas la collection avant
d'écrire (le jeton n'a pas ce droit, et la vérification serait de toute façon
sujette à concurrence). C'est le code `RECORD_NOT_UNIQUE` de Directus qui
déclenche le message « déjà inscrite ». **Il suppose une contrainte d'unicité sur
la colonne `email`** : si elle manque côté CMS, le doublon est accepté sans
erreur et le visiteur reçoit une confirmation ordinaire.

Le décompte n'est jamais calculé côté serveur : lui et le navigateur ne liraient
pas la même seconde et React signalerait une divergence d'hydratation. Les blocs
affichent un tiret jusqu'au premier rendu client.

Les animations de la page (préfixe `jp-`) sont déclarées dans `globals.css` — une
règle `@keyframes` n'a pas d'équivalent dans l'attribut `style`. Sous
`prefers-reduced-motion`, la charte ramène leur durée à 0,001 ms et leur compteur
d'itérations à 1 : les entrées se figent sur leur dernière image au lieu de
disparaître, et les boucles s'arrêtent au lieu de tourner à vide.

## Signalements citoyens (`/signaler`)

Le premier service **réellement en fonction** : ce que le visiteur envoie part
au CMS et n'a rien de fictif. La route est ouverte quel que soit `COMING_SOON`
— le signalement n'attend pas l'ouverture de la plateforme — et la page
d'attente y renvoie par un bouton.

L'engagement est énoncé en tête de page, avant le formulaire : les signalements
sont **collectés, documentés et transmis aux autorités compétentes**, sans
distinction de secteur, de marque, d'entreprise ou de service, public comme
privé. Rien dans le schéma ni dans le formulaire ne restreint le périmètre : le
produit est en saisie libre, et le secteur ne sert qu'à orienter le dossier.

Ce que le visiteur peut donner :

| | |
|---|---|
| Produit ou service | **obligatoire**, saisie libre, plus un secteur et une marque facultatifs |
| Localité | région (liste des quatorze, plus la diaspora), commune libre, contact — ou **rien du tout** |
| Photos | zéro, une ou deux |
| Description | texte libre **ou** note vocale, enregistrée depuis le navigateur |

La seule exigence de fond, en plus du nom : **au moins une preuve** — une
photo, une description ou une note vocale. Le nom d'un produit seul ne
documente rien.

**L'anonymat n'est pas un affichage.** La case cochée, ni la région, ni la
commune, ni le contact ne sont envoyés ; et la route les écarterait de toute
façon, pour qu'un champ rempli avant que la case ne soit cochée ne se retrouve
pas en base à l'insu de qui l'a décochée.

**Les photos sont ré-encodées dans le navigateur** (`src/lib/photo.ts`) avant
l'envoi. Le poids en est la raison visible — de 6 Mo à 300 Ko, ce qui change
tout sur une connexion mobile — mais pas la seule : le passage par un canevas
ne recopie que les pixels, et laisse tomber les données EXIF, coordonnées GPS
comprises. Quelqu'un qui a demandé l'anonymat les enverrait sans le savoir.

Chaque envoi reçoit une **référence** (`SG-XXXX-XXXX`, alphabet sans caractères
confondables) : c'est le seul moyen de retrouver un dossier anonyme, et la clé
de suivi auprès des autorités saisies.

### La route, et pourquoi ce n'est pas une action serveur

L'envoi passe par `POST /api/signalement` et non par une action `« use
server »` : les actions sérialisent leur corps et le plafonnent à 1 Mo, ce qui
refuserait deux photos et une note vocale. Une route lit le `multipart/form-data`
tel quel.

Elle porte le même champ leurre que l'inscription (`site`), un garde-fou de
débit de cinq envois par quart d'heure et par adresse
(`src/lib/limite-debit.ts` — en mémoire, donc par instance : il arrête la
rafale, pas une campagne organisée), et refait côté serveur tous les contrôles
que le formulaire fait côté navigateur. Un contrôle de navigateur n'engage
personne.

Les fichiers partent **avant** la ligne. Si l'écriture échoue, les fichiers
déjà montés sont effacés et rien n'est enregistré : mieux vaut un envoi à
refaire qu'un signalement amputé de ses preuves sans que personne ne le sache.

### Créer la collection dans Directus

```bash
node --env-file=.env scripts/directus-signalements.mjs
```

Le script crée `yombal_signalement` : la collection, ses champs, les relations
vers `directus_files` pour les photos et la note vocale, et le dossier de
médiathèque. Il est **idempotent** — il relit ce qui existe avant d'écrire, ne
recrée jamais un champ présent et ne touche à aucune donnée. On peut donc le
rejouer après avoir ajouté un champ, sur une instance en production.

Il lui faut un jeton **administrateur** (`DIRECTUS_ADMIN_TOKEN`, à défaut
`ADMIN_TOKEN`). En sortie, il imprime l'identifiant du dossier à reporter dans
`DIRECTUS_DOSSIER_SIGNALEMENTS`, puis la liste des droits à accorder au jeton
public. En lui passant `DIRECTUS_POLICY_ID` — la police du visiteur public sous
Directus 11, le rôle sous Directus 10 — il les accorde lui-même au lieu de les
imprimer.

Sans ces droits, le formulaire reçoit des 403 : le message affiché reste
générique, le journal serveur dit lequel manque.

Un droit mérite d'être signalé à part, parce qu'il ne se manifeste pas par un
403 : la **lecture** de `directus_files`. Sans elle, Directus accepte bien le
téléversement, puis répond `204` sans corps — l'identifiant du fichier n'arrive
jamais, la photo ne peut plus être rattachée et l'envoi échoue alors que le
fichier, lui, est en médiathèque. La lecture de `id` suffit à le débloquer. La
lecture de `yombal_signalement` est en revanche facultative : la référence est
tirée avant l'écriture, l'application n'a jamais besoin de relire sa ligne.

Deux listes vivent en double, dans `src/lib/signalement.ts` et dans le script :
les régions et les secteurs. Le script tourne hors du bundle Next, sans
TypeScript ni résolution d'alias, et ne peut pas les importer. **Si l'une bouge,
bouger l'autre** — sinon le formulaire proposera un choix que la validation du
CMS refusera.

## Les sept écrans

Une seule page, sept vues, un état partagé — comme dans la maquette.

| Onglet | Contenu |
|---|---|
| Accueil | Campagne active, prix médian vs prix citoyen, six compteurs, journal, réponses officielles |
| Signaler | Formulaire en cinq étapes : produit, prix et conditionnement, lieu et date, preuve, récapitulatif |
| Observatoire | Médiane, min–max, prix normalisé, évolution 7 j / 30 j, échantillon, comparaisons et corrections |
| Vote | Trois produits documentés, un seul retenu, résultats en direct |
| Campagne | Page officielle : les faits, série J-14 → J7, journal, conditions d'arrêt, double compteur, alternatives, kit |
| Bilan | Provisoire à J7 ou définitif à J21, tableau avant / pendant / après, limites, engagements, exports |
| Modération | File priorisée par alertes, contrôles, décisions (raccourcis V / C / R) |

Le prototype est **réellement interactif** : un signalement envoyé entre dans la
file de modération, et sa validation déplace la médiane de l'observatoire et les
chiffres de la campagne.

## Organisation

```
src/
  app/
    page.tsx               l'aiguillage : page d'attente ou prototype
    poc/page.tsx           le prototype, toujours joignable
    signaler/page.tsx      le signalement citoyen, en service
    api/signalement/       la route qui reçoit photos, note vocale et ligne
    actions.ts             inscription à la liste de diffusion (« use server »)
    layout.tsx             layout et styles globaux
  lib/inscription.ts       le vocabulaire partagé du formulaire
  lib/signalement.ts       listes, bornes et noms de champs, des deux côtés
  lib/signalements.ts      l'envoi au CMS : fichiers puis ligne (serveur seul)
  lib/photo.ts             réduction et effacement des EXIF (navigateur seul)
  lib/limite-debit.ts      le garde-fou de débit de la route
  components/signaler/     le formulaire, les photos, la note vocale
  components/bientot/      la page d'attente
  components/poc/
    shell.tsx              bandeau, ruban, en-tête, onglets, pied de page
    views/                 les sept vues
  lib/poc/
    data.ts                référentiels et jeu de données fictif
    use-poc.ts             état, calculs et actions (équivalent du renderVals de la maquette)
    style.ts               conversion des styles en ligne de la maquette
```

`style.ts` mérite un mot : la maquette porte tous ses styles en ligne. Plutôt que
de les réécrire en classes — et de risquer une dérive visuelle — le portage les
conserve tels quels et les convertit à la volée. Ce qui est écrit dans les vues
est exactement ce que porte le fichier d'origine.

## Identité

La charte **30JPLJP** est déclarée une seule fois, dans le bloc `:root` de
`src/app/globals.css` — couleurs *et* formes. Aucun composant ne code une
couleur, une épaisseur de trait ou un rayon en dur : changer de charte, c'est
réécrire ce seul bloc.

**Couleurs.** Vert `#00783A` pour l'action et les prix conformes, jaune
`#F8C000` pour la campagne — il ne porte que du noir —, rouge `#E00810` pour
les écarts au-dessus du seuil, noir `#0A0A0A` pour la structure et le contour.

**Formes.** « Contour noir, angles francs. » Deux épaisseurs (`--trait` 2 px
pour les éléments porteurs, `--trait-fin` 1,5 px pour les cartes, les jauges et
les lignes de liste) et une échelle de rayons unique : `--r-carte` 14 px,
`--r-bloc` 12 px, `--r-bouton` 10 px, `--r-pastille` 6 px. Le ruban-drapeau
(`--ruban`) reprend les proportions du logo : vert 40 %, jaune 34 %, rouge
26 %.

**Typographie.** Poppins 800 pour les titres, les chiffres et les boutons,
Inter pour le corps. Les poids intermédiaires ont été supprimés : Poppins n'est
pas une police variable, un `font-weight:750` s'arrondissait différemment selon
le navigateur.

**Verrouillage.** `src/components/poc/logo.tsx` porte les trois éléments de
marque : le verrouillage complet `#30JoursPourLeJustePrix` — casse chameau,
jamais coupé, chaque mot dans sa couleur, cerné de noir, ce contour étant ce
qui rend le jaune lisible sur blanc —, sa variante blanche pour les fonds
sombres, et le sigle court `30JPLJP`.

Le découpage en couleurs suit le **logo gravé** (`#30` vert, `Jours` jaune,
`PourLe` noir, `Juste` vert, `Prix` rouge) et non le rendu du document de
charte, qui teinte `#30Jours` en vert et `Pour` en jaune. Les deux se
contredisent ; c'est la marque déposée dans `public/` qui tranche. Si la charte
doit primer, une seule liste est à corriger, `MOTS` en tête de `logo.tsx`.

Le contour noir des boutons est appliqué par une règle unique dans
`globals.css`, la maquette portant ses styles en ligne. Elle exclut les lignes
de liste (`.poc-ligne`, `.poc-liste`) et la zone de preuve (`.poc-preuve`) :
« porteur » désigne les boutons d'action et les pastilles, pas une liste de
choix qu'un trait noir alourdirait.

## Données

**Tout est fictif.** Le jeu de démonstration est produit par un générateur
déterministe (`buildSeed`) : les mêmes prix apparaissent à chaque chargement. La
bande en tête de page le signale en permanence, comme l'exige le critère de
recette 16.8. Rien n'est persisté : l'état vit dans la session du navigateur.

## Ce que le POC ne fait pas

Pas d'authentification, pas d'envoi d'alertes, pas de carte. Ces briques sont
décrites dans le cahier des charges et restent à implémenter.

La vue « Signaler » du prototype reste une **maquette** : elle ne persiste rien
et sa file de modération vit dans la session du navigateur. Le signalement
réel, lui, est sur `/signaler` (voir plus haut) — c'est là que photos et notes
vocales partent vraiment au CMS.

## Note

`_ancienne-version/` contient la première version du projet, écrite avant que la
maquette ne soit disponible. Elle n'est plus référencée par l'application et peut
être supprimée.
