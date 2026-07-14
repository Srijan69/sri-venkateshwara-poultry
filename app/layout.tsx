import type { Metadata, Viewport } from "next";
import { Fraunces, Nunito } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/providers/SmoothScroll";
import { SITE } from "@/lib/config";

// Warm, editorial display serif for headings…
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

// …and a friendly, rounded sans for body copy.
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — Farm-fresh eggs, booked in a tap`,
    template: `%s · ${SITE.shortName}`,
  },
  description: SITE.description,
  keywords: [
    "fresh eggs",
    "poultry farm",
    "farm eggs online",
    "country eggs",
    "nati eggs",
    "organic eggs",
    "egg delivery",
    "Karnataka",
  ],
  openGraph: {
    type: "website",
    title: `${SITE.name} — Farm-fresh eggs`,
    description: SITE.tagline,
    siteName: SITE.name,
    url: SITE.url,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — Farm-fresh eggs`,
    description: SITE.tagline,
  },
};

export const viewport: Viewport = {
  themeColor: "#4d7c3a",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${nunito.variable}`}>
      <body className="min-h-dvh antialiased">
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
