"use server";
import { refresh } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/server/session";
import { addMarks, approveMarks, assign, changeMark, followUp, importStudents, markSchema } from "@/server/teach";
import { readStudents, type RowError } from "@/lib/csv";

const me = () => requireStaff("TEACHER", "SCHOOL_ADMIN");
const ids = z.array(z.uuid()).min(1).max(200);

export async function assignAction(activityId: string, studentIds: string[]): Promise<number | null> {
  const staff = await me();
  if (!z.uuid().safeParse(activityId).success || !ids.safeParse(studentIds).success) return null;
  return assign(staff, activityId, studentIds);
}
export async function followUpAction(input: unknown): Promise<boolean> {
  const staff = await me();
  const v = z.object({ studentId: z.uuid(), topicId: z.uuid().nullable(), kind: z.enum(["NOTE", "RESOLVED"]), note: z.string().max(500).optional() }).safeParse(input);
  const ok = v.success && (await followUp(staff, v.data));
  if (ok) refresh();
  return ok;
}
export async function addMarksAction(input: unknown): Promise<boolean> {
  const staff = await me();
  const v = markSchema.safeParse(input);
  const ok = v.success && !!(await addMarks(staff, v.data));
  if (ok) refresh();
  return ok;
}
export async function approveMarksAction(list: string[]) {
  const staff = await me();
  if (ids.safeParse(list).success) await approveMarks(staff, list);
  refresh();
}
export async function changeMarkAction(input: unknown): Promise<boolean> {
  const staff = await me();
  const v = z.object({ id: z.uuid(), score: z.number().min(0).max(1000).multipleOf(0.01), reason: z.string().trim().min(1).max(300) }).safeParse(input);
  const ok = v.success && (await changeMark(staff, v.data.id, v.data.score, v.data.reason));
  if (ok) refresh();
  return ok;
}
export type ImportResult = { added: number } | { taken: string[] } | { errors: RowError[] } | { failed: true };
export async function importAction(classId: string, text: string): Promise<ImportResult> {
  const staff = await me();
  if (typeof text !== "string" || text.length > 100_000) return { failed: true };
  const { students, errors } = readStudents(text);
  if (errors.length) return { errors };
  return (await importStudents(staff, classId, students)) ?? { failed: true };
}
