import type { Metadata } from "next";
import { Connexion } from "@/components/admin/connexion";
import { Console } from "@/components/admin/console";
import { tableau } from "@/lib/admin/abonnes";
import { lister } from "@/lib/admin/signalements";
import { FILTRE_INITIAL, PAGE_VIDE, type PageSignalements } from "@/lib/admin/etats";
import { configurationAdmin, sessionValide } from "@/lib/admin/session";

/* La session vit dans un cookie : la page ne peut pas être mise en cache, sinon
   le tableau de bord d'une séance serait resservi à la suivante. */
export const dynamic = "force-dynamic";

/* Un backoffice n'a rien à faire dans un index. L'en-tête ne remplace pas
   l'authentification — il évite seulement que l'adresse circule. */
export const metadata: Metadata = {
  title: "Backoffice — 30JPLJP",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminPage() {
  const manque = configurationAdmin();
  if (manque) {
    /* Sans identifiants configurés, `ouvrirSession` refuse tout : la page dirait
       « mot de passe incorrect » à quelqu'un qui n'a rien fait de faux. On
       nomme la vraie cause — la page n'est de toute façon accessible à
       personne tant qu'elle est dans cet état. */
    return (
      <Avis titre="Backoffice non configuré">
        Variables manquantes : <strong>{manque}</strong>. Renseigne-les dans
        <code> .env</code> puis redémarre le serveur.
      </Avis>
    );
  }

  if (!(await sessionValide())) return <Connexion />;

  try {
    /* La liste de diffusion et la file de signalements sont demandées de
       front : deux allers-retours au CMS l'un après l'autre doubleraient
       l'attente devant une page blanche. */
    const [debut, signalements] = await Promise.all([
      tableau(),
      premiereFile(),
    ]);
    return <Console debut={debut} signalements={signalements} />;
  } catch (cause) {
    console.error("[admin] lecture du CMS impossible :", cause);
    return (
      <Avis titre="Le CMS ne répond pas">
        La liste de diffusion n&apos;a pas pu être lue. Vérifie
        <code> ADMIN_TOKEN</code> et ses droits de lecture sur
        <code> yombal_register</code>, puis recharge.
      </Avis>
    );
  }
}

/**
 * La première page de signalements, dont l'échec ne fait pas tomber la console.
 *
 * Un CMS qui ne rend pas la liste de diffusion est un backoffice sans objet, et
 * la page le dit franchement. Une collection de signalements absente ou
 * inaccessible, elle, est un cas ordinaire — le schéma n'a peut-être pas encore
 * été posé par `scripts/directus-signalements.mjs`. La campagne et l'import
 * continuent de fonctionner ; c'est la section qui porte son propre message.
 */
async function premiereFile(): Promise<PageSignalements> {
  try {
    return await lister(FILTRE_INITIAL);
  } catch (cause) {
    console.error("[admin] lecture des signalements impossible :", cause);
    return {
      ...PAGE_VIDE,
      erreur: cause instanceof Error ? cause.message : "Signalements illisibles.",
    };
  }
}

function Avis({
  titre,
  children,
}: {
  titre: string;
  children: React.ReactNode;
}) {
  return (
    <main
      className="charte"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "28px",
        fontFamily: "var(--font-corps), Helvetica, Arial, sans-serif",
        color: "var(--texte)",
      }}
    >
      <div
        style={{
          maxWidth: "480px",
          background: "var(--carte)",
          border: "var(--trait-fin) solid var(--bordure)",
          borderRadius: "var(--r-carte)",
          padding: "28px",
        }}
      >
        <h1
          style={{
            margin: "0 0 12px",
            fontFamily: "var(--font-titre), var(--font-corps), sans-serif",
            fontSize: "20px",
          }}
        >
          {titre}
        </h1>
        <p style={{ margin: 0, lineHeight: 1.6, color: "var(--texte-3)" }}>
          {children}
        </p>
      </div>
    </main>
  );
}
