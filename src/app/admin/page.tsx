import type { Metadata } from "next";
import { Connexion } from "@/components/admin/connexion";
import { Console } from "@/components/admin/console";
import { tableau } from "@/lib/admin/abonnes";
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
    return <Console debut={await tableau()} />;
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
