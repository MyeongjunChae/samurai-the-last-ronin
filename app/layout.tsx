import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/manrope/300.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const metadata: Metadata = {
  title: "SAMURAI — The Last Ronin | Cinematic 3D Experience",
  description:
    "Enter the world of the Last Ronin through an immersive Japanese samurai adventure featuring cinematic 3D environments, ancient temples, atmospheric forests and interactive storytelling.",
  applicationName: "SAMURAI — The Last Ronin",
  keywords: [
    "samurai",
    "ronin",
    "cinematic 3D",
    "Japanese mythology",
    "interactive storytelling",
    "WebGL experience",
  ],
  authors: [{ name: "Last Ronin Studio" }],
  creator: "Last Ronin Studio",
  robots: siteUrl
    ? { index: true, follow: true, googleBot: { index: true, follow: true } }
    : { index: false, follow: false },
  alternates: siteUrl ? { canonical: new URL(siteUrl).toString() } : undefined,
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "SAMURAI — The Last Ronin",
    description:
      "A cinematic Japanese samurai adventure. Walk through rain-soaked villages, bamboo forests and ancient fortresses as one warrior faces his final duel.",
    siteName: "SAMURAI — The Last Ronin",
    images: [
      {
        url: "/assets/images/og-poster.png",
        width: 1200,
        height: 630,
        alt: "The Last Ronin beneath a red moon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SAMURAI — The Last Ronin",
    description:
      "A cinematic Japanese samurai adventure told through six interactive 3D chapters.",
    images: ["/assets/images/og-poster.png"],
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  category: "entertainment",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#08090C",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
