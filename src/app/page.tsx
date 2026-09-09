import { existsSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { Bientot } from "@/components/bientot/bientot";
import { PocSamaPanier } from "@/components/poc/shell";
import { etatVeille } from "@/lib/sondel";

/* Le drapeau est lu à chaque requête, pas figé au build : basculer la variable
   puis redémarrer suffit, sans reconstruire. */
export const dynamic = "force-dynamic";

const enConstruction = () => process.env.COMING_SOON === "true";

/* Le logo de marque est servi depuis `public/`. On vérifie sa présence ici
   plutôt que de compter sur un `onError` côté client : l'erreur de chargement
   est émise avant l'hydratation, React ne la verrait pas et la page afficherait
   une image cassée. Absent, le verrouillage typographique prend le relais. */
const LOGO = "/assets/images/image.png";
const logoDisponible = () =>
  existsSync(path.join(process.cwd(), "public", LOGO));

/* Cible du décompte. Repoussée par variable d'environnement plutôt que par
   modification du code : la date d'ouverture bouge, la page non. */
const LANCEMENT_PAR_DEFAUT = "2026-10-01T08:00:00+00:00";
const dateLancement = () => process.env.DATE_LANCEMENT || LANCEMENT_PAR_DEFAUT;

export function generateMetadata(): Metadata {
  return enConstruction()
    ? {
        title: "#30JoursPourLeJustePrix — la plateforme arrive",
        description:
          "Trente jours pour ne plus subir la vie chère en silence. La plateforme citoyenne de suivi des prix ouvre bientôt : laisse ton adresse pour être prévenu.",
      }
    : {};
}

export default function Page() {
  if (!enConstruction()) return <PocSamaPanier />;
  return (
    <Bientot
      logo={logoDisponible() ? LOGO : null}
      dateLancement={dateLancement()}
      /* L'état de la veille est lu ici, au rendu serveur, et descendu tel quel :
         la page est déjà `force-dynamic`, il est donc frais à chaque requête. */
      etatVeille={etatVeille(Date.now())}
    />
  );
}
