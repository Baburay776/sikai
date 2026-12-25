import { z } from "zod";
import type { Payload } from "./content-schema";

const index = z.number().int().min(0).max(20);
/** A child's first answer to a question, exactly as given. */
export const responseSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("choice"), choice: index }).strict(),
  z.object({ kind: z.literal("pairs"), moves: z.array(z.tuple([index, index])).min(1).max(100) }).strict(),
  z.object({ kind: z.literal("order"), order: z.array(index).min(1).max(20) }).strict(),
]);
export type Response = z.infer<typeof responseSchema>;

/**
 * Was the first answer right?
 * - choice: the first option chosen is the answer
 * - pairs: the first partner tried for every left card is its own
 * - order: the first order checked is complete and right
 */
export function isCorrect(payload: Payload, response: Response): boolean {
  if (payload.kind === "choice" && response.kind === "choice") return response.choice === payload.answer;
  if (payload.kind === "pairs" && response.kind === "pairs") {
    const first = new Map<number, number>();
    for (const [left, right] of response.moves) if (!first.has(left)) first.set(left, right);
    return payload.pairs.every((_, i) => first.get(i) === i);
  }
  if (payload.kind === "order" && response.kind === "order")
    return response.order.length === payload.items.length && response.order.every((v, i) => v === i);
  return false;
}
