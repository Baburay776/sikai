import { currentSession } from "@/server/session";
import { syncRun, syncSchema } from "@/server/play";

const reply = (body: object, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

export async function POST(request: Request) {
  // Browsers always send Origin on cross-site POSTs; refuse any that is not this site.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return reply({ error: "forbidden" }, 403);
  const session = await currentSession();
  if (!session?.student) return reply({ error: "signed-out" }, 401);
  const text = await request.text();
  if (text.length > 200_000) return reply({ error: "too-large" }, 413);
  let json: unknown;
  try { json = JSON.parse(text); } catch { return reply({ error: "invalid" }, 400); }
  const body = syncSchema.safeParse(json);
  if (!body.success) return reply({ error: "invalid" }, 400);
  const result = await syncRun(session.student, body.data);
  return result.ok ? reply(result) : reply(result, result.error === "forbidden" ? 403 : result.error === "other-student" ? 409 : 400);
}
