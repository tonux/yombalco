"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { deconnecter } from "@/app/yombal-admin/actions";
import { PAGES } from "@/lib/admin/chemin";
import { Ruban } from "@/components/poc/logo";
import { s } from "@/lib/poc/style";

/**
 * Le cadre du backoffice : le menu de flanc, et la place du contenu.
 *
 * Client parce qu'il lit le chemin courant pour marquer l'entrée active — rien
 * d'autre ne s'y passe. Les compteurs des pastilles viennent du serveur, par la
 * mise en page qui l'enveloppe.
 */

/* Des pictogrammes dessinés à la main plutôt qu'une police d'icônes : trois
   entrées ne justifient pas une dépendance, et un trait qui suit `currentColor`
   passe du gris au blanc avec le libellé quand l'entrée devient active. */
function Icone({ nom }: { nom: "bord" | "dossiers" | "liste" }) {
  const commun = {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    style: s("flex:0 0 auto;"),
  };

  if (nom === "bord") {
    return (
      <svg {...commun}>
        <rect x="3" y="3" width="7" height="8" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="11" width="7" height="10" rx="1.5" />
      </svg>
    );
  }

  if (nom === "dossiers") {
    return (
      <svg {...commun}>
        <path d="M12 3.5 3.5 7v5c0 4.6 3.4 7.7 8.5 8.9 5.1-1.2 8.5-4.3 8.5-8.9V7z" />
        <path d="M9.5 12.2 11.4 14l3.4-3.6" />
      </svg>
    );
  }

  return (
    <svg {...commun}>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </svg>
  );
}

type Entree = {
  href: string;
  libelle: string;
  icone: "bord" | "dossiers" | "liste";
  /** Ce qui attend une action humaine. `null` : compteur indisponible. */
  compteur?: number | null;
};

export function Coque({
  aTraiter,
  enAttente,
  children,
}: {
  aTraiter: number | null;
  enAttente: number | null;
  children: ReactNode;
}) {
  const chemin = usePathname();

  const entrees: Entree[] = [
    { href: PAGES.bord, libelle: "Tableau de bord", icone: "bord" },
    {
      href: PAGES.signalements,
      libelle: "Signalements",
      icone: "dossiers",
      compteur: aTraiter,
    },
    {
      href: PAGES.abonnes,
      libelle: "Abonnés",
      icone: "liste",
      compteur: enAttente,
    },
  ];

  return (
    <div
      className="charte bo-coque"
      style={s("font-family:var(--font-corps),Helvetica,Arial,sans-serif; color:var(--texte);")}
    >
      <aside className="bo-flanc">
        <Ruban hauteur="10px" />

        <div style={s("padding:16px 18px 4px;")}>
          <p style={s("margin:0 0 2px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:11.5px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color:var(--vert);")}>
            #30JoursPourLeJustePrix
          </p>
          <p style={s("margin:0; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:20px; font-weight:800; letter-spacing:-.03em; color:var(--noir);")}>
            Backoffice
          </p>
        </div>

        <nav className="bo-nav" aria-label="Sections du backoffice">
          {entrees.map((entree) => {
            /* La racine ne s'allume que sur elle-même : sans l'égalité stricte,
               le tableau de bord resterait actif sur toutes les sous-pages. */
            const actif =
              entree.href === PAGES.bord
                ? chemin === PAGES.bord
                : chemin.startsWith(entree.href);

            return (
              <Link
                key={entree.href}
                href={entree.href}
                className={`bo-lien${actif ? " actif" : ""}`}
                aria-current={actif ? "page" : undefined}
              >
                <Icone nom={entree.icone} />
                {entree.libelle}
                {typeof entree.compteur === "number" && entree.compteur > 0 && (
                  <span className="bo-compteur">
                    {entree.compteur.toLocaleString("fr-FR")}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* `margin-top:auto` ne pousse la déconnexion en bas que sur grand
            écran, où le flanc occupe toute la hauteur ; en rangée elle se range
            simplement après le menu. */}
        <form action={deconnecter} style={s("margin-top:auto; padding:12px 16px 16px;")}>
          <button
            type="submit"
            style={s("width:100%; min-height:40px; border-radius:var(--r-bouton); font-size:13.5px; font-weight:700; background:var(--carte); color:var(--texte-3); cursor:pointer;")}
          >
            Se déconnecter
          </button>
        </form>
      </aside>

      <main className="bo-corps">{children}</main>
    </div>
  );
}

/** Le titre d'une page du backoffice, posé de la même façon partout. */
export function Entete({ titre, aide }: { titre: string; aide: string }) {
  return (
    <header style={s("margin-bottom:22px;")}>
      <h1 style={s("margin:0 0 6px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:26px; font-weight:800; letter-spacing:-.03em; color:var(--noir);")}>
        {titre}
      </h1>
      <p style={s("margin:0; max-width:640px; font-size:14px; line-height:1.55; color:var(--tertiaire); text-wrap:pretty;")}>
        {aide}
      </p>
    </header>
  );
}
