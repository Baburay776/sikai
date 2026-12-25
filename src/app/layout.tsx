import type { Metadata, Viewport } from "next";
import "@fontsource/baloo-2/latin-700.css";
import "@fontsource/baloo-2/devanagari-700.css";
import "@fontsource/baloo-2/latin-800.css";
import "@fontsource/baloo-2/devanagari-800.css";
import "@fontsource/mukta/latin-400.css";
import "@fontsource/mukta/devanagari-400.css";
import "@fontsource/mukta/latin-600.css";
import "@fontsource/mukta/devanagari-600.css";
import "./globals.css";
import { getLang } from "@/server/session";

export const metadata: Metadata = { title: { default: "SikAI", template: "%s · SikAI" }, description: "Learn by playing. Classes 1 to 5, in Nepali and English.", icons: { icon: "/icon.svg", apple: "/icon-apple.png" }, appleWebApp: { capable: true, title: "SikAI" } };
export const viewport: Viewport = { themeColor: "#fba62b", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang={await getLang()}><body>{children}</body></html>;
}
