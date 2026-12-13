import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Elliptic Curve Labs | Solana Cryptography",
    short_name: "Elliptic Curve Labs",
    description: "Inspect Ed25519 signatures and compare them with post-quantum ML-DSA.",
    start_url: "/",
    display: "standalone",
    background_color: "#080d0e",
    theme_color: "#080d0e",
    icons: [
      {
        src: "/icon.svg?v=orbit-v8",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}


