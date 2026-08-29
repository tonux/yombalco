import type { Metadata } from "next";
import { PocSamaPanier } from "@/components/poc/shell";

/* Le prototype reste joignable ici même quand la racine affiche la page
   d'attente : l'équipe peut le montrer sans rebasculer la variable. */
export const metadata: Metadata = {
  title: "Yombal — prototype",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <PocSamaPanier />;
}
