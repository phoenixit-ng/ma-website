import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { JsonLd } from "@/components/site/json-ld";
import { SkipLink } from "@/components/site/skip-link";
import { schoolLd, websiteLd } from "@/lib/seo/jsonld";
import { SITE_TITLE, SITE_URL } from "@/lib/seo/metadata";
import "@/styles/globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_TITLE}` },
  description: "A Nigerian-British curriculum school in Sabo GRA, Kaduna.",
  applicationName: SITE_TITLE,
  formatDetection: { telephone: false },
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
        <JsonLd data={[schoolLd(), websiteLd()]} />
      </body>
    </html>
  );
}
