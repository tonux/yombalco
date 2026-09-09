import { s } from "@/lib/poc/style";
import { RESEAUX, type Reseau } from "@/lib/reseaux";

/**
 * Les comptes de la campagne, en boutons.
 *
 * Les logos sont tracés en SVG plutôt qu'appelés en image : quatre glyphes en
 * aplat pèsent moins qu'une requête, ils suivent la couleur du texte qui les
 * porte, et ils restent nets à toutes les tailles. Le nom du réseau accompagne
 * la poignée — un glyphe seul se reconnaît mal à 15 px, et se lit encore moins
 * bien à voix haute pour qui navigue au lecteur d'écran.
 */

/* Tracés officiels des marques (Simple Icons), en une seule courbe chacun pour
   qu'ils prennent la couleur courante sans réglage. */
const GLYPHES: Record<Reseau["cle"], string> = {
  x: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  instagram:
    "M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm7.846-10.405a1.441 1.441 0 01-2.88 0 1.44 1.44 0 012.88 0z",
  tiktok:
    "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z",
  facebook:
    "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
};

export function Glyphe({ cle, taille = 15 }: { cle: Reseau["cle"]; taille?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={taille}
      height={taille}
      fill="currentColor"
      style={s("display:block; flex:0 0 auto;")}
    >
      <path d={GLYPHES[cle]} />
    </svg>
  );
}

/**
 * La rangée de comptes.
 *
 * Les quatre libellés n'ont pas la même longueur. Chacun prend la sienne et
 * les boutons se partagent l'espace restant, plutôt que d'être coulés dans
 * des colonnes égales : c'est la seule façon que la plus longue poignée soit
 * lisible en entier dans une colonne étroite. Ils passent à la ligne ensemble
 * quand la largeur ne suffit plus — quatre de front sur un écran large, deux
 * par deux sur un téléphone.
 */
export function Reseaux({
  taille = "normale",
}: {
  /** `compacte` pour un pied de page, où les comptes accompagnent le reste. */
  taille?: "normale" | "compacte";
}) {
  const compact = taille === "compacte";

  return (
    <ul
      /* Une rangée souple, et non plus une grille à colonnes égales.
         
         Les colonnes égales garantissaient une répartition identique partout,
         mais elles donnaient à chaque compte la même largeur — celle du plus
         étroit que la colonne pouvait offrir. Dans la colonne d'accueil, plus
         resserrée que le bloc de contact, cette part ne suffisait plus à
         `@30JPLJP_SN` : la poignée se coupait en « @30JPLJP_… ». Une poignée
         tronquée est une poignée qu'on ne peut ni lire ni retaper, ce qui est
         un défaut plus grave qu'une ligne inégale.
         
         Chaque bouton prend donc sa largeur propre et se partage le reste
         (`flex:1 1 auto`) : les quatre tiennent de front là où ils tiennent,
         se répartissent l'espace en trop, et passent à la ligne ensemble
         quand la place manque vraiment. */
      style={s(
        "margin:0; padding:0; list-style:none; display:flex; flex-wrap:wrap;" +
          (compact ? " gap:8px;" : " gap:10px;"),
      )}
    >
      {RESEAUX.map((reseau) => (
        <li key={reseau.cle} style={s("flex:1 1 auto; min-width:0;")}>
          <a
            href={reseau.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${reseau.nom} : ${reseau.poignee}`}
            style={s(
              "display:flex; align-items:center; justify-content:center;" +
                " border:var(--trait-fin) solid var(--bordure);" +
                " border-radius:var(--r-bouton); background:var(--carte); color:var(--noir);" +
                " font-weight:700; text-decoration:none;" +
                (compact
                  ? " gap:7px; min-height:36px; padding:0 10px; font-size:13px;"
                  : " gap:8px; min-height:44px; padding:0 12px; font-size:14.5px;"),
            )}
          >
            <Glyphe cle={reseau.cle} taille={compact ? 13 : 15} />
            {/* À l'écran, le glyphe nomme le réseau et le bouton n'affiche que
                la poignée : « Instagram @30jpljp_sn » en toutes lettres ne tient
                pas sur une ligne dans une colonne de cette largeur, et le nom
                repoussé à la ligne déséquilibre la rangée. Le nom n'est pas
                perdu pour autant — il est dans le nom accessible du lien, que
                le lecteur d'écran annonce à la place du contenu. */}
            <span style={s("overflow:hidden; text-overflow:ellipsis; white-space:nowrap;")}>
              {reseau.poignee}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
