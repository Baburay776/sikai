import { Habre } from "@/components/art/Animals";
import { getT } from "@/server/session";
export default async function NotFound() {
  const { t } = await getT();
  return <main className="grid min-h-dvh place-items-center p-6 text-center"><div><Habre className="mx-auto w-44" /><h1 className="my-5 text-3xl">{t("notFound")}</h1><a href="/" className="btn-main">{t("home")}</a></div></main>;
}
