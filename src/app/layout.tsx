import type { Metadata } from "next";
import { Lalezar, Rubik } from "next/font/google";
import "./globals.css";

// Deux polices qui ont aussi l'arabe : un prénom écrit en arabe garde le même style.
const rubik = Rubik({ variable: "--font-rubik", subsets: ["latin"] });
const lalezar = Lalezar({ variable: "--font-lalezar", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Comptoir", template: "%s · Comptoir" },
  description: "Carte de fidélité pour cafés",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${rubik.variable} ${lalezar.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
