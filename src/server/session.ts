import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { StaffRole } from "@/generated/prisma/enums";
import { translator, type Lang } from "@/lib/i18n";
import { closeSession, findSession } from "./login";

const COOKIE = "sikai_session";
const LANG = "sikai_lang";

async function isHttps() {
  return process.env.APP_URL?.startsWith("https://") || (await headers()).get("x-forwarded-proto")?.split(",")[0] === "https";
}
export async function clientIp() {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}
export const OWN_PHONE_HOURS = 30 * 24;
export async function setSession(token: string, ownPhone = false) {
  const jar = await cookies();
  const old = jar.get(COOKIE)?.value;
  if (old) await closeSession(old);
  // On a shared device the cookie goes when the browser closes. On the child's own phone it lasts 30 days.
  jar.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: await isHttps(), path: "/", ...(ownPhone && { maxAge: OWN_PHONE_HOURS * 3600 }) });
}
export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await closeSession(token);
  jar.delete(COOKIE);
}
export async function setLang(lang: Lang) {
  (await cookies()).set(LANG, lang, { sameSite: "lax", secure: await isHttps(), path: "/", maxAge: 31_536_000 });
}

export const currentSession = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? findSession(token) : null;
});
export const getLang = cache(async (): Promise<Lang> => {
  const saved = (await cookies()).get(LANG)?.value;
  if (saved === "en" || saved === "ne") return saved;
  return (await headers()).get("accept-language")?.toLowerCase().startsWith("ne") ? "ne" : "en";
});
export async function getT() {
  const lang = await getLang();
  return { lang, t: translator(lang) };
}

export async function requireStudent() {
  const s = await currentSession();
  if (!s?.student) redirect(s?.staff ? staffHome(s.staff.role) : "/login");
  return s.student;
}
export const staffHome = (role: string) => (role === "TEACHER" ? "/teacher" : role === "SCHOOL_ADMIN" ? "/school" : "/admin");
export async function requireStaff(...roles: StaffRole[]) {
  const s = await currentSession();
  if (!s?.staff) redirect(s?.student ? "/home" : "/staff/login");
  if (!roles.includes(s.staff.role)) redirect(staffHome(s.staff.role));
  return s.staff;
}
