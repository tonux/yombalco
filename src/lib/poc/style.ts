import type { CSSProperties } from "react";

const cache = new Map<string, CSSProperties>();

/**
 * Convertit une déclaration CSS écrite comme dans la maquette
 * (« margin:0 0 6px; font-size:31px; ») en objet de style React.
 *
 * Le POC d'origine est un fichier HTML dont chaque élément porte son style en
 * ligne. Conserver ces chaînes telles quelles évite toute dérive visuelle lors
 * du portage : ce qui est écrit ici est exactement ce que porte la maquette.
 */
export function s(css: string): CSSProperties {
  const hit = cache.get(css);
  if (hit) return hit;

  const out: Record<string, string> = {};
  for (const decl of css.split(";")) {
    const i = decl.indexOf(":");
    if (i === -1) continue;
    const prop = decl.slice(0, i).trim();
    const value = decl.slice(i + 1).trim();
    if (!prop || !value) continue;
    const key = prop.startsWith("--")
      ? prop
      : prop.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
    out[key] = value;
  }

  const frozen = out as CSSProperties;
  cache.set(css, frozen);
  return frozen;
}

/** Fusionne une chaîne de style de la maquette avec des valeurs dynamiques. */
export function sx(css: string, extra: CSSProperties): CSSProperties {
  return { ...s(css), ...extra };
}
