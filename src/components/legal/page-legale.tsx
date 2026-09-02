import type { ReactNode } from "react";
import { Verrouillage } from "@/components/poc/logo";
import { s } from "@/lib/poc/style";
import { MAJ, estManquant } from "@/lib/legal";

/**
 * Le cadre commun aux trois textes légaux.
 *
 * Un texte de droit se lit en colonne étroite, avec des titres qui se repèrent
 * et des paragraphes qui respirent : ce n'est pas de la décoration, c'est ce
 * qui fait qu'il est lu au lieu d'être survolé. La charte de la campagne reste,
 * mais sans animation — ces pages-là ne se donnent pas en spectacle.
 */

export function PageLegale({
  titre,
  chapeau,
  children,
}: {
  titre: string;
  chapeau: string;
  children: ReactNode;
}) {
  return (
    <div
      className="charte"
      style={s("min-height:100vh; display:flex; flex-direction:column; background:var(--fond); color:var(--texte); font-family:var(--font-corps),Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased;")}
    >
      <div style={s("height:10px; background:var(--ruban);")} />

      <header style={s("background:var(--carte); border-bottom:1px solid var(--bordure);")}>
        <div style={s("width:100%; max-width:720px; margin:0 auto; padding:16px 20px; display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap;")}>
          <a href="/" style={s("display:block; text-decoration:none;")}>
            <Verrouillage taille="clamp(19px,4.4vw,24px)" trait="1.8px" />
          </a>
          <a
            href="/"
            style={s("font-size:13.5px; font-weight:600; color:var(--tertiaire); text-decoration:none;")}
          >
            ← Accueil
          </a>
        </div>
      </header>

      <main style={s("width:100%; max-width:720px; margin:0 auto; padding:32px 20px 56px;")}>
        <h1 style={s("margin:0 0 12px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:clamp(27px,5.4vw,38px); font-weight:800; letter-spacing:-.035em; line-height:1.1; color:var(--noir); text-wrap:pretty;")}>
          {titre}
        </h1>

        <p style={s("margin:0 0 8px; font-size:16px; line-height:1.6; color:var(--texte-2); text-wrap:pretty;")}>
          {chapeau}
        </p>

        <p style={s("margin:0 0 30px; font-size:13px; color:var(--tertiaire);")}>
          Dernière mise à jour : {MAJ}
        </p>

        {children}

        <Boussole />
      </main>

      <footer style={s("margin-top:auto; border-top:1px solid var(--bordure); background:var(--carte); padding:20px; display:flex; gap:14px; justify-content:center; flex-wrap:wrap; font-size:13px; color:var(--tertiaire); text-align:center;")}>
        <span>Yombalco · 30JPLJP · une campagne citoyenne</span>
        <span style={s("color:var(--desactive-fond);")}>·</span>
        <span>Sénégal — plateforme citoyenne de suivi des prix</span>
      </footer>
    </div>
  );
}

/** Les trois textes se renvoient l'un à l'autre : ils forment un tout. */
function Boussole() {
  const liens = [
    { href: "/mentions-legales", texte: "Mentions légales" },
    { href: "/cgu", texte: "Conditions d'utilisation" },
    { href: "/confidentialite", texte: "Données personnelles" },
  ];

  return (
    <nav style={s("margin-top:40px; padding-top:20px; border-top:1px solid var(--bordure); display:flex; gap:8px 20px; flex-wrap:wrap; font-size:13.5px;")}>
      {liens.map((l) => (
        <a key={l.href} href={l.href} style={s("color:var(--vert); font-weight:600;")}>
          {l.texte}
        </a>
      ))}
    </nav>
  );
}

/* --------------------------------------------------------------------------
   Les briques d'un texte
   -------------------------------------------------------------------------- */

export function Article({
  numero,
  titre,
  children,
}: {
  numero: number;
  titre: string;
  children: ReactNode;
}) {
  return (
    <section style={s("margin:0 0 30px;")}>
      <h2 style={s("margin:0 0 10px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:19px; font-weight:800; letter-spacing:-.015em; color:var(--noir); text-wrap:pretty;")}>
        <span style={s("color:var(--vert); margin-right:9px;")}>{numero}.</span>
        {titre}
      </h2>
      <div style={s("font-size:15px; line-height:1.7; color:var(--texte-2);")}>
        {children}
      </div>
    </section>
  );
}

export function P({ children }: { children: ReactNode }) {
  return (
    <p style={s("margin:0 0 12px; text-wrap:pretty;")}>{children}</p>
  );
}

export function Liste({ items }: { items: ReactNode[] }) {
  return (
    <ul style={s("margin:0 0 12px; padding-left:20px; display:flex; flex-direction:column; gap:7px;")}>
      {items.map((item, rang) => (
        <li key={rang} style={s("text-wrap:pretty;")}>
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Une définition : l'intitulé, puis la valeur. */
export function Fiche({ lignes }: { lignes: [string, string][] }) {
  return (
    <dl style={s("margin:0 0 12px; display:grid; grid-template-columns:minmax(0,auto) minmax(0,1fr); gap:6px 16px;")}>
      {lignes.map(([cle, valeur]) => (
        <div key={cle} style={s("display:contents;")}>
          <dt style={s("font-size:14px; color:var(--tertiaire); white-space:nowrap;")}>
            {cle}
          </dt>
          <dd style={s("margin:0; font-size:14.5px;")}>
            <Valeur texte={valeur} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Une valeur encore manquante ne se fond pas dans le texte.
 *
 * Un document légal publié avec un trou est pire qu'un document absent : il
 * fait croire à une conformité qui n'existe pas. Le trou se voit donc, en
 * jaune, jusqu'à ce que `lib/legal.ts` soit rempli.
 */
export function Valeur({ texte }: { texte: string }) {
  if (!estManquant(texte)) return <>{texte}</>;

  return (
    <mark style={s("background:var(--jaune-clair); color:var(--jaune-texte); padding:1px 7px; border-radius:var(--r-pastille); font-size:13px; font-weight:700;")}>
      {texte}
    </mark>
  );
}

/** Un avertissement encadré, pour ce qui ne doit pas être lu de travers. */
export function Encadre({
  titre,
  children,
  ton = "attention",
}: {
  titre: string;
  children: ReactNode;
  ton?: "attention" | "calme";
}) {
  const couleurs =
    ton === "attention"
      ? { fond: "var(--jaune-clair)", bord: "var(--jaune-bordure)", encre: "var(--jaune-texte)" }
      : { fond: "var(--carte)", bord: "var(--bordure)", encre: "var(--texte-2)" };

  return (
    <div
      style={s(
        `margin:0 0 16px; padding:16px 18px; border-radius:var(--r-bloc); background:${couleurs.fond}; border:var(--trait-fin) solid ${couleurs.bord}; color:${couleurs.encre}; font-size:14.5px; line-height:1.65;`,
      )}
    >
      <strong style={s("display:block; margin-bottom:6px; font-size:14.5px;")}>
        {titre}
      </strong>
      {children}
    </div>
  );
}
