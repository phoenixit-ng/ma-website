import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { SkipLink } from "@/components/site/skip-link";
import "@/styles/globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Manna Academy, Kaduna",
  description: "A Nigerian-British curriculum school in Sabo GRA, Kaduna.",
};

export const viewport: Viewport = { themeColor: "#004396", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={outfit.variable}>
      <head>
        <link rel="preload" href="/fonts/source-sans-3-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <SkipLink />
        <Header />
        <main id="main" tabIndex={-1} className="relative z-(--z-content) outline-none">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
