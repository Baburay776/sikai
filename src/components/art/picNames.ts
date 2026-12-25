import type { PicName } from "@/lib/content-schema";
/** Spoken and screen-reader names: [English, Nepali]. */
export const PIC_NAMES: Record<PicName, [string, string]> = {
  apple: ["apple", "स्याउ"], mango: ["mango", "आँप"], banana: ["banana", "केरा"], ball: ["ball", "बल"], book: ["book", "किताब"],
  pencil: ["pencil", "सिसाकलम"], cup: ["cup", "कप"], fish: ["fish", "माछा"], cat: ["cat", "बिरालो"], dog: ["dog", "कुकुर"], cow: ["cow", "गाई"],
  hen: ["hen", "कुखुरी"], egg: ["egg", "अण्डा"], bird: ["bird", "चरा"], butterfly: ["butterfly", "पुतली"], caterpillar: ["caterpillar", "झुसिलकिरा"],
  chrysalis: ["chrysalis", "प्युपा"], tree: ["tree", "रुख"], flower: ["flower", "फूल"], leaf: ["leaf", "पात"], seed: ["seed", "बिउ"], sprout: ["sprout", "टुसा"],
  sun: ["sun", "घाम"], moon: ["moon", "जून"], star: ["star", "तारा"], cloud: ["cloud", "बादल"], rain: ["rain", "पानी परेको"], mountain: ["mountain", "हिमाल"],
  house: ["house", "घर"], hand: ["hand", "हात"], eye: ["eye", "आँखा"], ear: ["ear", "कान"], nose: ["nose", "नाक"], mouth: ["mouth", "मुख"],
  soap: ["soap", "साबुन"], brush: ["toothbrush", "दाँत माझ्ने ब्रस"], kite: ["kite", "चङ्गा"], bus: ["bus", "बस"], milk: ["milk", "दुध"], rice: ["rice", "भात"],
};
