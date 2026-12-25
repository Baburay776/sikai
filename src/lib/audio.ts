"use client";
/** Reads text aloud with the device's own voices. Hindi voices read Devanagari, so they are a fallback for Nepali. */
let voices: SpeechSynthesisVoice[] = [];
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  const load = () => (voices = speechSynthesis.getVoices());
  load();
  speechSynthesis.addEventListener?.("voiceschanged", load);
}
export function speak(text: string): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  if (!voices.length) voices = speechSynthesis.getVoices();
  const nepali = /[\u0900-\u097F]/.test(text);
  const find = (code: string) => voices.find((v) => v.lang.toLowerCase().startsWith(code));
  const voice = nepali ? (find("ne") ?? find("hi")) : (find("en-in") ?? find("en"));
  if (!voice) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/_{2,}/g, "..."));
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.85;
  speechSynthesis.speak(u);
  return true;
}
export const hush = () => { if (typeof window !== "undefined" && "speechSynthesis" in window) speechSynthesis.cancel(); };

let ctx: AudioContext | undefined;
/** Short, soft notes made on the device, so there are no sound files to download. */
export function chime(kind: "good" | "try" | "done", on: boolean) {
  if (!on) return;
  try {
    ctx ??= new AudioContext();
    const notes = { good: [659, 880], try: [392, 349], done: [523, 659, 784, 1047] }[kind];
    notes.forEach((f, i) => {
      const t = ctx!.currentTime + i * 0.12, o = ctx!.createOscillator(), g = ctx!.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(ctx!.destination); o.start(t); o.stop(t + 0.32);
    });
  } catch { /* sound is optional */ }
}
