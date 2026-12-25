import { offlinePack } from "@/server/play";
import { currentSession } from "@/server/session";
export async function GET() {
  const headers = { "cache-control": "no-store" }, s = await currentSession();
  if (!s?.student) return Response.json({ error: "signed-out" }, { status: 401, headers });
  return Response.json(await offlinePack(s.student), { headers });
}
