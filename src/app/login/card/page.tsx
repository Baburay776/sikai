import { Habre } from "@/components/art/Animals";
import { getLang } from "@/server/session";
import { CardOpener } from "./CardOpener";
export default async function Page() {
  return <main className="grid min-h-dvh place-items-center p-6"><div className="max-w-md text-center"><Habre className="mx-auto mb-4 w-44" wave /><CardOpener lang={await getLang()} /></div></main>;
}
