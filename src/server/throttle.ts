import { db } from "./db";

/**
 * Counts an attempt before the secret is checked, in one statement, so parallel guesses cannot
 * slip past. From the `limit`-th failure the key locks for 5 minutes, doubling up to a day.
 * Returns false when the key is locked.
 */
export async function allowAttempt(key: string, limit = 5): Promise<boolean> {
  const rows = await db.$queryRaw<unknown[]>`
    INSERT INTO "LoginThrottle" ("key", "failures", "windowStart") VALUES (${key}, 1, now())
    ON CONFLICT ("key") DO UPDATE SET
      "failures" = CASE WHEN "LoginThrottle"."windowStart" < now() - interval '1 day' THEN 1 ELSE "LoginThrottle"."failures" + 1 END,
      "windowStart" = CASE WHEN "LoginThrottle"."windowStart" < now() - interval '1 day' THEN now() ELSE "LoginThrottle"."windowStart" END,
      "lockedUntil" = CASE
        WHEN "LoginThrottle"."windowStart" >= now() - interval '1 day' AND "LoginThrottle"."failures" + 1 >= ${limit}::int
        THEN now() + least(interval '1 day', interval '5 minutes' * power(2, least(10, "LoginThrottle"."failures" + 1 - ${limit}::int)))
        ELSE NULL END
    WHERE "LoginThrottle"."lockedUntil" IS NULL OR "LoginThrottle"."lockedUntil" <= now()
    RETURNING 1`;
  return rows.length > 0;
}
export const clearAttempts = (key: string) => db.loginThrottle.deleteMany({ where: { key } });

/** A whole class shares one internet address, so this limit is generous and successes are refunded. */
export async function allowAddress(ip: string): Promise<boolean> {
  const rows = await db.$queryRaw<{ failures: number }[]>`
    INSERT INTO "LoginThrottle" ("key", "failures", "windowStart") VALUES (${"ip:" + ip}, 1, now())
    ON CONFLICT ("key") DO UPDATE SET
      "failures" = CASE WHEN "LoginThrottle"."windowStart" < now() - interval '15 minutes' THEN 1 ELSE "LoginThrottle"."failures" + 1 END,
      "windowStart" = CASE WHEN "LoginThrottle"."windowStart" < now() - interval '15 minutes' THEN now() ELSE "LoginThrottle"."windowStart" END
    RETURNING "failures"`;
  return rows[0]!.failures <= 200;
}
export const refundAddress = (ip: string) =>
  db.loginThrottle.updateMany({ where: { key: "ip:" + ip, failures: { gt: 0 } }, data: { failures: { decrement: 1 } } });
