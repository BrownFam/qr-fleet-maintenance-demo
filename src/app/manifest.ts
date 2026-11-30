import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fleet Service",
    short_name: "Fleet",
    description: "Scan a machine and open its service history.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f3ef",
    theme_color: "#1c1917",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
