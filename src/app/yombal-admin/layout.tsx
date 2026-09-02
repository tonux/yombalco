import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Connexion } from "@/components/admin/connexion";
import { Coque } from "@/components/admin/coque";
import { Avis } from "@/components/admin/avis";
import { compteursParStatut } from "@/lib/admin/signalements";
import { fileEnAttente } from "@/lib/admin/abonnes";
import { STATUT_DEFAUT } from "@/lib/admin/etats";
import { configurationAdmin, sessionValide } from "@/lib/admin/session";

/* La session vit dans un cookie : rien de ce qui est sous le backoffice ne peut être
   mis en cache, sinon le travail d'une séance serait resservi à la suivante. */
export const dynamic = "force-dynamic";

/* Un backoffice n'a rien à faire dans un index. L'en-tête ne remplace pas
   l'authentification — il évite seulement que l'adresse circule. */
export const metadata: Metadata = {
  title: "Backoffice — 30JPLJP",
  robots: { index: false, follow: false, nocache: true },
};

/**
 * La barrière et le cadre, posés une seule fois pour toutes les pages du
 * backoffice.
 *
 * Le contrôle de session est ici et non dans chaque page : une page ajoutée
 * plus tard est protégée du seul fait d'être placée sous ce dossier. Il ne
 * dispense pas les actions serveur de leur propre `exigerSession` — une action
 * est une route publique, que la protection de la page qui l'affiche ne couvre
 * pas.
 */
export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const manque = configurationAdmin();
  if (manque) {
    /* Sans identifiants configurés, `ouvrirSession` refuse tout : la page
       dirait « mot de passe incorrect » à quelqu'un qui n'a rien fait de faux.
       On nomme la vraie cause — le backoffice n'est de toute façon accessible à
       personne tant qu'il est dans cet état. */
    return (
      <Avis titre="Backoffice non configuré">
        Variables manquantes : <strong>{manque}</strong>. Renseigne-les dans
        <code> .env</code> puis redémarre le serveur.
      </Avis>
    );
  }

  if (!(await sessionValide())) return <Connexion />;

  /* Les pastilles du menu ne sont qu'un repère : un CMS muet les fait taire
     (`null`) sans empêcher la page demandée de se rendre — elle dira elle-même
     ce qui ne va pas, avec le détail qu'il faut. */
  const [aTraiter, enAttente] = await Promise.all([
    compteursParStatut()
      .then((c) => (c[STATUT_DEFAUT] ?? 0) + (c.en_verification ?? 0))
      .catch(() => null),
    fileEnAttente().catch(() => null),
  ]);

  return (
    <Coque aTraiter={aTraiter} enAttente={enAttente}>
      {children}
    </Coque>
  );
}
