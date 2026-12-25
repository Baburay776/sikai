import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";

const N = 16384;
const derive = (secret: string, salt: Buffer, n: number) =>
  new Promise<Buffer>((ok, no) => scrypt(secret, salt, 32, { N: n, r: 8, p: 1, maxmem: 128 * n * 8 * 2 }, (e, k) => (e ? no(e) : ok(k))));

export async function hashSecret(secret: string) {
  const salt = randomBytes(16);
  return `scrypt$${N}$${salt.toString("base64")}$${(await derive(secret, salt, N)).toString("base64")}`;
}
export async function checkSecret(secret: string, stored: string) {
  const [, n, salt, hash] = stored.split("$");
  const expected = Buffer.from(hash!, "base64");
  return timingSafeEqual(await derive(secret, Buffer.from(salt!, "base64"), Number(n)), expected);
}
/** Same work as a real check, so response time does not reveal which accounts exist. */
const nobody = hashSecret(randomBytes(16).toString("hex"));
export const checkNobody = async (secret: string) => (await checkSecret(secret, await nobody), false);

export const newToken = () => randomBytes(32).toString("base64url");
export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const newPin = () => String(randomInt(0, 10_000)).padStart(4, "0");
