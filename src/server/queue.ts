import "server-only";
import { cache } from "react";
import { requireStaff } from "./session";
import { attentionQueue } from "./teach";
/** Shared by the menu badge and the page, so one visit works it out once. */
export const myQueue = cache(async () => (await attentionQueue(await requireStaff("TEACHER", "SCHOOL_ADMIN"))) ?? []);
