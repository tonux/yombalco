import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yombal — #30JoursPourLeJustePrix",
  description:
    "Prototype de la plateforme citoyenne Yombal : observatoire des prix, vote citoyen, campagne ciblée, bilan public et file de modération. Données fictives.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <head>
        {/* Charte 30JPLJP : Poppins pour les titres et les chiffres, Inter pour
            le corps. Chargées par lien : si Google Fonts est injoignable, la
            page retombe sur la pile système au lieu d'échouer au build. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&family=Inter:wght@300..800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
