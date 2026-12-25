import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "SikAI", short_name: "SikAI", description: "Learn by playing. Classes 1 to 5, Nepali and English.", id: "/", start_url: "/home", scope: "/", display: "standalone", background_color: "#fff7e6", theme_color: "#fba62b",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }] };
}
