import type { ReactNode } from "react";
import { s } from "@/lib/poc/style";

/**
 * L'écran des empêchements : ce qui manque, dit en une carte au milieu de rien.
 *
 * Il vit hors de la coque et sans menu, parce qu'il paraît là où le backoffice
 * n'a pas encore de quoi fonctionner — une navigation vers des pages tout aussi
 * vides n'y servirait à rien.
 */
export function Avis({
  titre,
  children,
  /* Faux quand l'avis paraît à l'intérieur de la coque, à la place du contenu
     d'une page : le menu tient déjà la hauteur, et un second plein écran
     pousserait la carte hors de vue. */
  plein = true,
}: {
  titre: string;
  children: ReactNode;
  plein?: boolean;
}) {
  return (
    <main
      className={plein ? "charte" : undefined}
      style={s(
        (plein ? "min-height:100vh; background:var(--fond);" : "min-height:52vh;") +
          " display:flex; align-items:center; justify-content:center; padding:28px; font-family:var(--font-corps),Helvetica,Arial,sans-serif; color:var(--texte);",
      )}
    >
      <div style={s("max-width:480px; background:var(--carte); border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:28px;")}>
        <h1 style={s("margin:0 0 12px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:20px; font-weight:800; letter-spacing:-.02em; color:var(--noir);")}>
          {titre}
        </h1>
        <p style={s("margin:0; line-height:1.6; color:var(--texte-3);")}>
          {children}
        </p>
      </div>
    </main>
  );
}
