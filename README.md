# Yombal — POC

Portage en Next.js du prototype **« POC Yombal v2.dc.html »** (dossier
`POC/`). Les sept écrans, leurs données, leur logique et leurs styles sont repris
de la maquette : le prototype se manipule ici comme dans Claude Design, mais dans
un projet qui peut évoluer.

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
- **Les inscriptions** sont ajoutées à `.data/liste-diffusion.csv`, hors du
  dépôt. C'est suffisant sur une machine à disque persistant, mais **pas sur
  Vercel ni Netlify**, où le disque est jetable : il faut y remplacer le corps
  d'`enregistrer` dans `src/app/actions.ts` par un appel au service d'emailing.
  Le reste du fichier n'a pas à changer.

Le formulaire refuse les adresses mal formées, ignore les doublons sans casse et
porte un champ leurre (`site`) auquel les robots répondent — leur envoi reçoit
une confirmation mais n'est pas enregistré.

Le décompte n'est jamais calculé côté serveur : lui et le navigateur ne liraient
pas la même seconde et React signalerait une divergence d'hydratation. Les blocs
affichent un tiret jusqu'au premier rendu client.

Les animations de la page (préfixe `jp-`) sont déclarées dans `globals.css` — une
règle `@keyframes` n'a pas d'équivalent dans l'attribut `style`. Sous
`prefers-reduced-motion`, la charte ramène leur durée à 0,001 ms et leur compteur
d'itérations à 1 : les entrées se figent sur leur dernière image au lieu de
disparaître, et les boucles s'arrêtent au lieu de tourner à vide.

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
    actions.ts             inscription à la liste de diffusion (« use server »)
    layout.tsx             layout et styles globaux
  lib/inscription.ts       le vocabulaire partagé du formulaire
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

Pas de base de données, pas d'authentification, pas d'envoi d'alertes, pas de
carte, pas d'upload réel de photo. Ces briques sont décrites dans le cahier des
charges et restent à implémenter.

## Note

`_ancienne-version/` contient la première version du projet, écrite avant que la
maquette ne soit disponible. Elle n'est plus référencée par l'application et peut
être supprimée.
