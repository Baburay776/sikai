/** Reads the secret from a scanned login card, or null if the code is something else. */
export const cardToken = (scanned: string) => /^https?:\/\/[^/]+\/login\/card#([\w-]{43})$/.exec(scanned.trim())?.[1] ?? null;
