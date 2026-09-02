import { s } from "@/lib/poc/style";

/**
 * Les liens légaux, tels qu'ils paraissent au pied de chaque page publique.
 *
 * Ils sont regroupés ici pour que l'ajout d'un futur texte se fasse en un seul
 * endroit, et surtout pour qu'aucune page publique ne finisse par en manquer :
 * la loi impose qu'ils soient accessibles depuis tout le site, pas seulement
 * depuis l'accueil.
 */
const LIENS = [
  { href: "/mentions-legales", texte: "Mentions légales" },
  { href: "/cgu", texte: "Conditions d'utilisation" },
  { href: "/confidentialite", texte: "Données personnelles" },
] as const;

export function LiensLegaux({ ton = "var(--tertiaire)" }: { ton?: string }) {
  return (
    <>
      {LIENS.map((lien) => (
        <a
          key={lien.href}
          href={lien.href}
          style={s(`font-size:13px; color:${ton}; text-decoration:underline;`)}
        >
          {lien.texte}
        </a>
      ))}
    </>
  );
}
