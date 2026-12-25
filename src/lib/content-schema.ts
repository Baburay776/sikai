import { z } from "zod";

/** Plain string = same in both languages. */
export const textSchema = z.union([z.string().min(1), z.object({ en: z.string().min(1), ne: z.string().min(1) }).strict()]);
export type Text = z.infer<typeof textSchema>;

export const PICS = [
  "apple", "mango", "banana", "ball", "book", "pencil", "cup", "fish", "cat", "dog", "cow", "hen", "egg", "bird",
  "butterfly", "caterpillar", "chrysalis", "tree", "flower", "leaf", "seed", "sprout", "sun", "moon", "star", "cloud",
  "rain", "mountain", "house", "hand", "eye", "ear", "nose", "mouth", "soap", "brush", "kite", "bus", "milk", "rice",
] as const;
export type PicName = (typeof PICS)[number];
export const SHAPES = ["circle", "square", "triangle", "rectangle"] as const;

export const visualSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("pic"), name: z.enum(PICS), count: z.number().int().min(1).max(20).optional() }).strict(),
  z.object({ type: z.literal("row"), names: z.array(z.enum(PICS)).min(2).max(5) }).strict(),
  z.object({ type: z.literal("blocks"), tens: z.number().int().min(0).max(9), ones: z.number().int().min(0).max(19) }).strict(),
  z.object({ type: z.literal("groups"), name: z.enum(PICS), groups: z.number().int().min(1).max(6), each: z.number().int().min(1).max(10) }).strict(),
  z.object({ type: z.literal("shape"), name: z.enum(SHAPES) }).strict(),
  z.object({ type: z.literal("fraction"), n: z.number().int().min(0), d: z.number().int().min(1).max(12) }).strict(),
  z.object({ type: z.literal("grid"), w: z.number().int().min(1).max(10), h: z.number().int().min(1).max(8) }).strict(),
  z.object({ type: z.literal("big"), text: textSchema }).strict(),
]);
export type Visual = z.infer<typeof visualSchema>;

export const faceSchema = z
  .object({ text: textSchema.optional(), visual: visualSchema.optional() })
  .strict()
  .refine((f) => f.text || f.visual, "needs text or a visual");
export type Face = z.infer<typeof faceSchema>;

const distinct = (faces: Face[]) => new Set(faces.map((f) => JSON.stringify(f))).size === faces.length;
const common = { prompt: textSchema, visual: visualSchema.optional(), hint: textSchema, explain: textSchema.optional() };

export const payloadSchema = z.discriminatedUnion("kind", [
  z
    .object({ kind: z.literal("choice"), ...common, options: z.array(faceSchema).min(2).max(4).refine(distinct, "options repeat"), answer: z.number().int().min(0) })
    .strict()
    .refine((p) => p.answer < p.options.length, "answer is not one of the options"),
  z
    .object({ kind: z.literal("pairs"), ...common, pairs: z.array(z.object({ left: faceSchema, right: faceSchema }).strict()).min(2).max(5) })
    .strict()
    .refine((p) => distinct(p.pairs.map((x) => x.left)) && distinct(p.pairs.map((x) => x.right)), "pairs repeat"),
  z.object({ kind: z.literal("order"), ...common, items: z.array(faceSchema).min(3).max(6).refine(distinct, "items repeat") }).strict(),
]);
export type Payload = z.infer<typeof payloadSchema>;
export type ChoicePayload = Extract<Payload, { kind: "choice" }>;
export type PairsPayload = Extract<Payload, { kind: "pairs" }>;
export type OrderPayload = Extract<Payload, { kind: "order" }>;

export const slideSchema = z.object({ visual: visualSchema, text: textSchema }).strict();
export const lessonSchema = z.array(slideSchema).min(2).max(6);
export type Slide = z.infer<typeof slideSchema>;

/** Which question kind each Phase 1 game template plays. */
export const TEMPLATE_KIND = { QUIZ: "choice", MATCH: "pairs", ORDER: "order" } as const;
export type PlayableTemplate = keyof typeof TEMPLATE_KIND;
export const isPlayable = (t: string): t is PlayableTemplate => t in TEMPLATE_KIND;
