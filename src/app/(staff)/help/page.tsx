import { getT } from "@/server/session";
export const metadata = { title: "Help" };
export default async function Page() {
  const { t } = await getT();
  return <><h1 className="mb-4 text-3xl">{t("help")}</h1><div className="grid max-w-3xl gap-4">{([1, 2, 3, 4, 5] as const).map((n) => <section key={n} className="card p-5"><h2 className="mb-1 text-xl">{t(`help${n}`)}</h2><p className="text-lg">{t(`help${n}b`)}</p></section>)}</div></>;
}
