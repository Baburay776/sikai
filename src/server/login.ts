import { db } from "./db";
import { checkNobody, checkSecret, newToken, sha256 } from "./crypto";
import { allowAddress, allowAttempt, clearAttempts, refundAddress } from "./throttle";

const HOUR = 3_600_000;
type Result = { ok: true; token: string; expiresAt: Date; language?: "EN" | "NE"; role?: string } | { ok: false; reason: "wrong" | "locked" };

async function open(owner: { staffId: string } | { studentId: string }, hours: number) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + hours * HOUR);
  await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db.session.create({ data: { ...owner, tokenHash: sha256(token), expiresAt } });
  return { token, expiresAt };
}

export async function loginStudent(schoolCode: string, code: string, pin: string, ip: string, hours = 8): Promise<Result> {
  schoolCode = schoolCode.trim().toUpperCase();
  code = code.trim().toUpperCase();
  const key = `student:${sha256(`${schoolCode}/${code}`)}`;
  if (!(await allowAddress(ip)) || !(await allowAttempt(key))) return { ok: false, reason: "locked" };
  const student = await db.student.findFirst({ where: { code, active: true, school: { code: schoolCode, active: true } } });
  if (!(student ? await checkSecret(pin, student.pinHash) : await checkNobody(pin))) return { ok: false, reason: "wrong" };
  await Promise.all([clearAttempts(key), refundAddress(ip)]);
  return { ok: true, language: student!.language, ...(await open({ studentId: student!.id }, hours)) };
}

export async function loginCard(token: string, ip: string, hours = 8): Promise<Result> {
  if (!(await allowAddress(ip))) return { ok: false, reason: "locked" };
  const student = await db.student.findFirst({ where: { cardHash: sha256(token), active: true, school: { active: true } } });
  if (!student) return { ok: false, reason: "wrong" };
  await refundAddress(ip);
  return { ok: true, language: student.language, ...(await open({ studentId: student.id }, hours)) };
}

export async function loginStaff(email: string, password: string, ip: string): Promise<Result> {
  email = email.trim().toLowerCase();
  const key = `staff:${sha256(email)}`;
  if (!(await allowAddress(ip)) || !(await allowAttempt(key))) return { ok: false, reason: "locked" };
  const staff = await db.staff.findUnique({ where: { email }, include: { school: true } });
  const usable = staff?.active && (staff.role === "SUPER_ADMIN" || staff.school?.active);
  if (!(usable ? await checkSecret(password, staff.passwordHash) : await checkNobody(password))) return { ok: false, reason: "wrong" };
  await Promise.all([clearAttempts(key), refundAddress(ip)]);
  return { ok: true, role: staff!.role, ...(await open({ staffId: staff!.id }, 12)) };
}

export async function findSession(token: string) {
  const s = await db.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { staff: { include: { school: true } }, student: { include: { school: true } } },
  });
  if (!s || s.expiresAt <= new Date()) return null;
  if (s.student) return s.student.active && s.student.school.active ? { student: s.student, staff: null } : null;
  if (s.staff) return s.staff.active && (s.staff.role === "SUPER_ADMIN" || s.staff.school?.active) ? { staff: s.staff, student: null } : null;
  return null;
}
export type SessionStudent = NonNullable<NonNullable<Awaited<ReturnType<typeof findSession>>>["student"]>;
export type SessionStaff = NonNullable<NonNullable<Awaited<ReturnType<typeof findSession>>>["staff"]>;
export const closeSession = (token: string) => db.session.deleteMany({ where: { tokenHash: sha256(token) } });
