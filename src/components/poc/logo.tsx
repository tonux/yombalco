import { sx } from "@/lib/poc/style";

/**
 * Le verrouillage du hashtag, tel que la charte le fixe : casse chameau sans
 * espace, jamais coupé sur deux lignes, chaque mot dans sa couleur, le tout
 * cerné de noir — c'est ce contour qui rend le jaune lisible sur blanc.
 *
 * Le découpage suit le logo lui-même (`public/assets/images/image.png`) et non
 * le rendu du document de charte, qui teinte « Pour » en jaune : sur le mot
 * d'ordre gravé, c'est « Jours » qui porte le jaune.
 */
const MOTS = [
  { txt: "#30", couleur: "var(--vert)" },
  { txt: "Jours", couleur: "var(--jaune)" },
  { txt: "PourLe", couleur: "var(--noir)" },
  { txt: "Juste", couleur: "var(--vert)" },
  { txt: "Prix", couleur: "var(--rouge)" },
];

const BASE =
  "display:inline-block; font-family:var(--font-titre),var(--font-corps),sans-serif;" +
  " font-weight:800; letter-spacing:-.03em; line-height:1.12; white-space:nowrap;" +
  " paint-order:stroke fill;";

export function Verrouillage({
  taille,
  trait,
  sombre = false,
}: {
  /** Toute valeur CSS : la charte impose 32 px de haut au minimum. */
  taille: string;
  /** Épaisseur du contour noir. Environ un treizième de la taille. */
  trait: string;
  /** Sur fond sombre, le verrouillage passe en blanc intégral, sans contour. */
  sombre?: boolean;
}) {
  return (
    <span
      style={sx(BASE, {
        fontSize: taille,
        ...(sombre ? {} : { WebkitTextStroke: `${trait} var(--noir)` }),
      })}
    >
      {MOTS.map((m) => (
        <span key={m.txt} style={{ color: sombre ? "#fff" : m.couleur }}>
          {m.txt}
        </span>
      ))}
    </span>
  );
}

/**
 * La version courte, en noir. Elle sert partout où le verrouillage complet ne
 * tiendrait pas sur une ligne : bandeau, pied de page, onglet.
 */
export function Sigle({ sombre = false }: { sombre?: boolean }) {
  return (
    <span
      style={sx(
        "display:inline-flex; align-items:center; border-radius:999px; padding:7px 14px;" +
          " font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:12.5px;" +
          " font-weight:700; letter-spacing:.06em; white-space:nowrap;",
        sombre
          ? { background: "#fff", color: "var(--noir)" }
          : { background: "var(--noir)", color: "#fff" },
      )}
    >
      30JPLJP
    </span>
  );
}

/** Le drapeau du panier, en tête et en pied de page. */
export function Ruban({ hauteur }: { hauteur: string }) {
  return <div style={sx("background:var(--ruban);", { height: hauteur })} />;
}
