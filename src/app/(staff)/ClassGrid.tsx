import Link from "next/link";
import type { T } from "@/lib/i18n";
import type { listClasses } from "@/server/staff";
export function ClassGrid({ classes, t }: { classes: Awaited<ReturnType<typeof listClasses>>; t: T }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {classes.map((c) => (
        <article key={c.id} className="card p-5">
          <h3 className="text-2xl"><Link href={`/teacher/classes/${c.id}`} className="hover:underline">{t("classN", { n: c.grade })} {c.section}</Link></h3>
          <p>{t("studentsN", { n: c._count.enrollments })}</p>
          <p className="text-muted">{c.teachers.map((x) => x.teacher.name).join(", ") || t("noTeacher")}</p>
          <div className="mt-3 flex gap-5"><Link className="inline-flex min-h-11 items-center font-semibold text-rust underline" href={`/teacher/classes/${c.id}`}>{t("students")}</Link><Link className="inline-flex min-h-11 items-center font-semibold text-rust underline" href={`/teacher/classes/${c.id}/cards`}>{t("loginCards")}</Link></div>
        </article>
      ))}
    </div>
  );
}
