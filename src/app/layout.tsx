import type { Metadata } from "next";
import { Playfair_Display, Inter, Great_Vibes } from "next/font/google";
import { ParticleBackground } from "@/components/ParticleBackground";
import { PageTransition } from "@/components/PageTransition";
import { AudioProvider } from "@/components/AudioProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { FloatingHearts } from "@/components/FloatingHearts";
import { PwaRegister } from "@/components/PwaRegister";
import { PaletteRoot } from "@/components/PaletteRoot";
import { ThemeToggle } from "@/components/ThemeToggle";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const greatVibes = Great_Vibes({
  variable: "--font-great-vibes",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aoi",
  description: "A gift from the heart, across the stars.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} ${greatVibes.variable}`}
    >
      <body className="font-sans overflow-x-hidden">
        <AudioProvider>
          <PwaRegister />
          <FloatingHearts count={10} />
          <ThemeToggle />
          <PaletteRoot>
            <ErrorBoundary>
              <ParticleBackground />
            </ErrorBoundary>
            <PageTransition>{children}</PageTransition>
          </PaletteRoot>
        </AudioProvider>
      </body>
    </html>
  );
}
