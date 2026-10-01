import type { Metadata } from "next";
import { Fraunces, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";

// Serif wordmark/headlines, Inter for UI text, Plex Mono for all numeric data.
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-fraunces",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
});

// Absolute base for og:image / canonical URLs. On Vercel this is the production
// domain; locally it falls back to localhost so metadata still resolves.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const DESCRIPTION =
  "Market Lab is a market-research and learning workspace with live charts, indicator and pattern explanations, backtesting, portfolio risk analysis and planning calculators, all built on real market data. Built by Karim Idriss.";
const TITLE = "Market Lab — learn to read the market with real data";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: TITLE, template: "%s · Market Lab by Karim Idriss" },
  description: DESCRIPTION,
  authors: [{ name: "Karim Idriss", url: "https://github.com/karimidriss068-cell" }],
  creator: "Karim Idriss",
  openGraph: {
    type: "website",
    siteName: "Market Lab by Karim Idriss",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Market Lab",
  description: DESCRIPTION,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any (web browser)",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: { "@type": "Person", name: "Karim Idriss", url: "https://github.com/karimidriss068-cell" },
  creator: { "@type": "Person", name: "Karim Idriss", url: "https://github.com/karimidriss068-cell" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${fraunces.variable} ${inter.variable} ${plexMono.variable} bg-base font-sans text-muted antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <div className="flex min-h-screen flex-col md:flex-row">
          <Sidebar />
          <main className="flex-1 overflow-y-auto p-4 sm:p-4 sm:p-6 md:p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
