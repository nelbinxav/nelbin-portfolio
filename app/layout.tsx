import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { site } from "@/content/site";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MotionRoot } from "@/components/motion/MotionRoot";

/*
 * Self-hosted (latin subset, variable weight; SIL Open Font License), so builds never depend on the network.
 * Headlines: Newsreader, upright only. Body: Geist. Figures and tool names: Geist Mono.
 */
const display = localFont({ src: "./fonts/Newsreader-Variable.woff2", weight: "200 800", style: "normal", variable: "--font-newsreader", display: "swap", fallback: ["Georgia", "serif"] });
const sans = localFont({ src: "./fonts/Geist-Variable.woff2", weight: "100 900", style: "normal", variable: "--font-geist", display: "swap", fallback: ["system-ui", "sans-serif"] });
const mono = localFont({ src: "./fonts/GeistMono-Variable.woff2", weight: "100 900", style: "normal", variable: "--font-geist-mono", display: "swap", preload: false, fallback: ["ui-monospace", "monospace"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.title}`, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} | ${site.title}`,
    description: site.positioning,
    url: "/",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: `${site.name}, ${site.title}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} | ${site.title}`,
    description: site.positioning,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = { themeColor: "#f3f0e8", colorScheme: "light" };

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: site.name,
      jobTitle: site.currentRole,
      worksFor: { "@type": "Organization", name: site.org },
      description: site.description,
      url: site.url,
      email: site.links.email,
      address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
      sameAs: [site.links.linkedin, site.links.github],
    },
    { "@type": "WebSite", name: site.name, url: site.url },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteNav />
        <main id="main">{children}</main>
        <SiteFooter />
        <MotionRoot />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
