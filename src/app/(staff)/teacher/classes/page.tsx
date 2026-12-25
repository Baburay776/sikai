import { listClasses } from "@/server/staff";
import { getT, requireStaff } from "@/server/session";
import { ClassGrid } from "../../ClassGrid";
export const metadata = { title: "Classes" };
export default async function Page() {
  const [staff, { t }] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN"), getT()]);
  const classes = await listClasses(staff);
  return <><h1 className="mb-5 text-3xl">{t(staff.role === "TEACHER" ? "myClasses" : "classes")}</h1>{classes.length ? <ClassGrid classes={classes} t={t} /> : <p className="card p-6">{t("noClasses")}</p>}</>;
}
