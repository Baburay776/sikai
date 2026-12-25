"use server";
import { refresh } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { z } from "zod";
import { AVATARS } from "@/components/art/avatarNames";
import { db } from "@/server/db";
import { loginCard, loginStaff, loginStudent } from "@/server/login";
import { clientIp, currentSession, endSession, OWN_PHONE_HOURS, requireStaff, requireStudent, setLang, setSession, staffHome } from "@/server/session";
import { issueCards } from "@/server/staff";

export type LoginState = { error?: "wrong" | "locked"; tries?: number };
const short = z.string().trim().min(1).max(40);

export async function studentLoginAction(prev: LoginState, form: FormData): Promise<LoginState> {
  const tries = (prev.tries ?? 0) + 1;
  const input = z.object({ school: short, code: short, pin: z.string().regex(/^\d{4}$/) }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "wrong", tries };
  const own = form.get("own") === "on";
  const r = await loginStudent(input.data.school, input.data.code, input.data.pin, await clientIp(), own ? OWN_PHONE_HOURS : undefined);
  if (!r.ok) return { error: r.reason, tries };
  await setSession(r.token, own === true);
  await setLang(r.language === "NE" ? "ne" : "en");
  redirect("/home");
}
export async function cardLoginAction(token: string, own = false): Promise<LoginState> {
  if (!z.string().regex(/^[\w-]{43}$/).safeParse(token).success) return { error: "wrong" };
  const r = await loginCard(token, await clientIp(), own === true ? OWN_PHONE_HOURS : undefined);
  if (!r.ok) return { error: r.reason };
  await setSession(r.token, own === true);
  await setLang(r.language === "NE" ? "ne" : "en");
  redirect("/home");
}
export async function staffLoginAction(prev: LoginState, form: FormData): Promise<LoginState> {
  const tries = (prev.tries ?? 0) + 1;
  const input = z.object({ email: z.string().trim().max(200), password: z.string().min(1).max(200) }).safeParse({ email: form.get("email"), password: form.get("password") });
  if (!input.success) return { error: "wrong", tries };
  const r = await loginStaff(input.data.email, input.data.password, await clientIp());
  if (!r.ok) return { error: r.reason, tries };
  await setSession(r.token);
  redirect(staffHome(r.role!));
}
export async function signOutAction() {
  const s = await currentSession();
  await endSession();
  redirect(s?.staff ? "/staff/login" : "/login");
}
export async function setLangAction(value: string) {
  const lang = z.enum(["en", "ne"]).parse(value);
  await setLang(lang);
  const s = await currentSession();
  if (s?.student) await db.student.update({ where: { id: s.student.id }, data: { language: lang === "ne" ? "NE" : "EN" } });
  refresh();
}
export async function saveSettingsAction(input: unknown) {
  const student = await requireStudent();
  const data = z.object({ sound: z.boolean(), calmMotion: z.boolean(), avatar: z.enum(AVATARS) }).partial().strict().parse(input);
  await db.student.update({ where: { id: student.id }, data });
  refresh();
}

export type Card = { id: string; name: string; code: string; avatar: string; pin: string; qr: string };
export async function issueCardsAction(classId: string, studentIds: string[]): Promise<Card[] | null> {
  const staff = await requireStaff("TEACHER", "SCHOOL_ADMIN");
  const ids = z.array(z.uuid()).min(1).max(100).safeParse(studentIds);
  if (!ids.success) return null;
  const cards = await issueCards(staff, classId, ids.data);
  if (!cards) return null;
  const h = await headers();
  const site = process.env.APP_URL?.replace(/\/$/, "") || `${h.get("x-forwarded-proto")?.split(",")[0] ?? "http"}://${h.get("host")}`;
  return Promise.all(cards.map(async ({ token, ...c }) => ({
    // After "#", so the token never reaches server logs.
    ...c, qr: `data:image/svg+xml;utf8,${encodeURIComponent(await QRCode.toString(`${site}/login/card#${token}`, { type: "svg", margin: 1, errorCorrectionLevel: "M" }))}`,
  })));
}
