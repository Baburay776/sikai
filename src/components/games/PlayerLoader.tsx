"use client";
import dynamic from "next/dynamic";
import { Habre } from "@/components/art/Animals";
/** Games shuffle cards at random, so they are drawn only in the browser. */
export const PlayerLoader = dynamic(() => import("./Player").then((m) => m.Player), {
  ssr: false, loading: () => <div className="grid min-h-dvh place-items-center"><Habre className="w-36 animate-float" /></div>,
});
