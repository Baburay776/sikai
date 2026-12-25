import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "SikAI", short_name: "SikAI", description: "Learn by playing. Classes 1 to 5, Nepali and English.", start_url: "/", display: "standalone", background_color: "#fff7e6", theme_color: "#fbb731",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }, { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }] };
}
