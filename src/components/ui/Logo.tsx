import { TreeMark } from "@/components/art/Brand";
export const Logo = ({ tagline, stacked = false }: { tagline?: string; stacked?: boolean }) => (
  <span className={`inline-flex items-center ${stacked ? "flex-col text-center" : "gap-2"}`}><TreeMark className={stacked ? "size-16" : "size-12"} /><span className="leading-none"><span className={`block font-display font-extrabold ${stacked ? "text-4xl" : "text-2xl"}`}>SikAI</span>{tagline && <span className="text-xs font-semibold text-muted">{tagline}</span>}</span></span>
);
