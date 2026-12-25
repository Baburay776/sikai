"use client";
import { useSyncExternalStore } from "react";
type Prompt = Event & { prompt: () => Promise<unknown> };
let saved: Prompt | null = null, installed = false;
const listeners = new Set<() => void>(), tell = () => listeners.forEach((f) => f());
if (typeof window !== "undefined") {
  installed = matchMedia("(display-mode: standalone)").matches;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); saved = e as Prompt; tell(); });
  window.addEventListener("appinstalled", () => { saved = null; installed = true; tell(); });
}
const get = () => (installed ? "installed" : saved ? "ready" : /iPhone|iPad/.test(navigator.userAgent) ? "ios" : "menu") as "installed" | "ready" | "ios" | "menu";
export const useInstall = () => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, get, () => null);
export const install = async () => { const p = saved; saved = null; await p?.prompt(); tell(); };
