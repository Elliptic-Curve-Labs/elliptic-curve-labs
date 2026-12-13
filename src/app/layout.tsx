import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AppProviders } from "@/components/providers";
import { NetworkBackground } from "@/components/visuals/network-background";
import { Navbar } from "@/components/layout/navbar";

const plusJakartaSans = localFont({
  src: "../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  variable: "--font-plus-jakarta-sans",
  weight: "200 800",
  style: "normal",
  display: "swap",
});
const displayFont = localFont({
  src: "../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  variable: "--curve-display", weight: "300 700", display: "swap"
});
const jetBrainsMono = localFont({
  src: "../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-jetbrains-mono",
  weight: "100 800",
  style: "normal",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ?? "https://ellipticlabs.online/";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Elliptic Curve Labs",
  title: {
    default: "Elliptic Curve Labs | Ed25519 & Solana Cryptography",
    template: "%s | Elliptic Curve Labs",
  },
  description:
    "Inspect Solana addresses, verify Ed25519 transaction signatures and compare elliptic curve signatures with post-quantum ML-DSA in your browser.",
  keywords: ["Elliptic Curve Labs", "Solana", "Ed25519", "elliptic curve cryptography", "ML-DSA", "signature verification"],
  authors: [{ name: "Elliptic Curve Labs" }],
  creator: "Elliptic Curve Labs",
  publisher: "Elliptic Curve Labs",
  icons: { icon: [{ url: "/icon.svg?v=orbit-v8", type: "image/svg+xml" }] },
  openGraph: {
    title: "Elliptic Curve Labs | Ed25519 & Solana Cryptography",
    description: "Inspect Solana addresses, verify Ed25519 transaction signatures and compare elliptic curve signatures with post-quantum ML-DSA in your browser.",
    type: "website",
    siteName: "Elliptic Curve Labs",
  },
  twitter: {
    card: "summary_large_image",
    site: "@ellipticlabssol",
    creator: "@ellipticlabssol",
    images: ["/opengraph-image"],
    title: "Elliptic Curve Labs | Ed25519 & Solana Cryptography",
    description: "Inspect Solana addresses, verify Ed25519 transaction signatures and compare elliptic curve signatures with post-quantum ML-DSA in your browser.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${plusJakartaSans.variable} ${jetBrainsMono.variable} ${displayFont.variable} `}>
      <body>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <NetworkBackground />
        <AppProviders>
          <Navbar />
          <div id="main-content">{children}</div>
        </AppProviders>
      </body>
    </html>
  );
}


