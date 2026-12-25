import type { ReactNode } from "react";

const I = "#3a2618";
const e = (x: number, y: number) => <circle cx={x} cy={y} r="2.800" fill={I} />;
const heads: Record<string, [string, ReactNode]> = {
  panda: ["#ffe1a8", <><path d="M12 22 14 8l13 7zM52 22 50 8l-13 7z" fill="#fff" stroke="#a8441c" strokeWidth="3" strokeLinejoin="round" /><ellipse cx="32" cy="34" rx="22" ry="19" fill="#c65a26" /><path d="M14 30c2-7 10-7 12-2-1 5-9 7-12 2zM50 30c-2-7-10-7-12-2 1 5 9 7 12 2z" fill="#fff" /><ellipse cx="32" cy="43" rx="11" ry="8" fill="#fff" />{e(23, 33)}{e(41, 33)}<ellipse cx="32" cy="39" rx="3.500" ry="2.500" fill={I} /><path d="M28 45c2 2 6 2 8 0" stroke={I} strokeWidth="2" fill="none" strokeLinecap="round" /></>],
  rhino: ["#d6e9f5", <><ellipse cx="14" cy="17" rx="6" ry="8" fill="#8792a3" /><ellipse cx="50" cy="17" rx="6" ry="8" fill="#8792a3" /><path d="M32 13c-14 0-19 9-18 20 1 14 7 23 18 23s17-9 18-23c1-11-4-20-18-20z" fill="#a3adbc" /><path d="M32 22c4 6 5 12 5 17H27c0-5 1-11 5-17z" fill="#fbf1dc" />{e(21, 33)}{e(43, 33)}<ellipse cx="32" cy="48" rx="13" ry="7" fill="#8792a3" /><circle cx="27" cy="47" r="1.800" fill={I} /><circle cx="37" cy="47" r="1.800" fill={I} /></>],
  danphe: ["#e5dcf8", <><path d="M30 16c-4-6-3-10-1-12M33 15c0-6 2-10 5-11M36 16c3-4 6-6 10-6" stroke="#2f8f7f" strokeWidth="3" fill="none" strokeLinecap="round" /><circle cx="32" cy="33" r="19" fill="#2f7fa8" /><path d="M14 38c4 14 32 14 36 0-2 17-12 20-18 20s-16-3-18-20z" fill="#c65a26" /><path d="M19 24c6-8 20-8 26 0-6 3-20 3-26 0z" fill="#49b39a" /><circle cx="24" cy="32" r="5.500" fill="#fff" /><circle cx="40" cy="32" r="5.500" fill="#fff" />{e(24, 32)}{e(40, 32)}<path d="m27 38 5 9 5-9c-3-2-7-2-10 0z" fill="#fbb731" /></>],
  yak: ["#ffe9c7", <><path d="M14 20C5 18 4 9 8 5c1 6 5 8 12 9M50 20c9-2 10-11 6-15-1 6-5 8-12 9" fill="#d9c39c" /><path d="M32 11c-14 0-20 10-19 24 0 8 3 13 6 17l3-4 4 7 6-4 6 4 4-7 3 4c3-4 6-9 6-17 1-14-5-24-19-24z" fill="#5b4032" /><path d="M20 24c2-9 22-9 24 0-3-3-6-1-7 1-2-3-7-3-9 0-2-2-5-4-8-1z" fill="#8b6750" />{e(23, 32)}{e(41, 32)}<ellipse cx="32" cy="43" rx="10" ry="7" fill="#e9c9ae" /><circle cx="28" cy="42" r="1.600" fill={I} /><circle cx="36" cy="42" r="1.600" fill={I} /></>],
  tiger: ["#ffd9c9", <><circle cx="14" cy="16" r="7" fill="#e98a2c" /><circle cx="50" cy="16" r="7" fill="#e98a2c" /><circle cx="32" cy="34" r="22" fill="#f59f3f" /><path d="M32 12v9M25 13l2 7M39 13l-2 7M11 31l8 2M11 39l8-1M53 31l-8 2M53 39l-8-1" stroke={I} strokeWidth="3" strokeLinecap="round" /><ellipse cx="32" cy="44" rx="11" ry="8" fill="#fff" />{e(24, 32)}{e(40, 32)}<path d="M28 39h8l-4 4z" fill="#c0504a" /><path d="M28 47c2 2 6 2 8 0" stroke={I} strokeWidth="2" fill="none" strokeLinecap="round" /></>],
  elephant: ["#dff0d8", <><ellipse cx="12" cy="30" rx="11" ry="15" fill="#8d9bb0" /><ellipse cx="52" cy="30" rx="11" ry="15" fill="#8d9bb0" /><ellipse cx="12" cy="30" rx="6" ry="9" fill="#f0b7ab" /><ellipse cx="52" cy="30" rx="6" ry="9" fill="#f0b7ab" /><circle cx="32" cy="28" r="17" fill="#a7b4c6" /><path d="M27 34h10c0 9 0 13 5 17-2 6-15 6-15-5z" fill="#a7b4c6" stroke="#8d9bb0" strokeWidth="2" />{e(25, 27)}{e(39, 27)}</>],
};

export function Avatar({ name, className = "size-12" }: { name: string; className?: string }) {
  const [bg, art] = heads[name] ?? heads.panda!;
  return <svg viewBox="0 0 64 64" className={`${className} shrink-0 rounded-full`} style={{ background: bg }} aria-hidden><g transform="translate(5 5) scale(.84)">{art}</g></svg>;
}

/** Habre, the red panda, dressed for graduation. */
export function Habre({ className = "w-40", wave = false, cheer = false, book = false }: { className?: string; wave?: boolean; cheer?: boolean; book?: boolean }) {
  const arm = (d: string) => <><path d={d} fill="none" stroke="#22375c" strokeWidth="24" strokeLinecap="round" /><path d={d} fill="none" stroke="#22375c" strokeWidth="24" strokeLinecap="round" /></>;
  const paw = (x: number, y: number) => <circle cx={x} cy={y} r="13" fill="#4a2c1d" />;
  return (
    <svg viewBox="0 0 220 240" className={className} aria-hidden>
      <ellipse cx="108" cy="228" rx="72" ry="8" fill="#1b2b45" opacity=".12" />
      <path d="M150 208c44 6 62-28 52-66" fill="none" stroke="#d9631e" strokeWidth="30" strokeLinecap="round" />
      <path d="M150 208c44 6 62-28 52-66" fill="none" stroke="#f7bd7c" strokeWidth="30" strokeDasharray="11 17" strokeDashoffset="-12" />
      <ellipse cx="80" cy="220" rx="22" ry="12" fill="#4a2c1d" /><ellipse cx="136" cy="220" rx="22" ry="12" fill="#4a2c1d" />
      <path d="M108 122c-34 0-46 30-54 88 34 12 74 12 108 0-8-58-20-88-54-88z" fill="#2c4672" />
      <path d="M54 210c34 12 74 12 108 0l-1-8c-34 11-72 11-106 0z" fill="#f58a1f" />
      <path d="M88 130c2 24 8 40 20 52 12-12 18-28 20-52z" fill="#fff" />
      <path d="M80 132c4 26 12 44 28 60 16-16 24-34 28-60l-10-3c-2 22-8 36-18 48-10-12-16-26-18-48z" fill="#f58a1f" />
      {cheer ? <g>{arm("M72 156 44 128")}{paw(38, 120)}</g> : <g>{arm("M70 156c-6 10-6 20 6 28")}{!book && paw(80, 190)}</g>}
      <g className={wave ? "wave" : undefined}>{wave || cheer ? <>{arm("M146 156l26-30")}{paw(180, 117)}</> : <>{arm("M146 156c6 10 6 20-6 28")}{!book && paw(136, 190)}</>}</g>
      {book && !cheer && <g transform="rotate(-4 104 186)"><rect x="72" y="162" width="62" height="50" rx="4" fill="#1d5fd1" /><path d="M78 162v50" stroke="#16489f" strokeWidth="4" /><path d="M74 212h58" stroke="#fff" strokeWidth="4" /><text x="106" y="192" textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff" fontFamily="Baloo 2, sans-serif">SikAI</text><circle cx="72" cy="194" r="11" fill="#4a2c1d" />{!wave && <circle cx="136" cy="190" r="11" fill="#4a2c1d" />}</g>}
      <path d="M50 62 46 26l38 16zM166 62l4-36-38 16z" fill="#fff" stroke="#b34a14" strokeWidth="7" strokeLinejoin="round" />
      <ellipse cx="108" cy="90" rx="67" ry="54" fill="#e2702a" />
      <path d="M108 38c-10 12-12 24-8 36h16c4-12 2-24-8-36z" fill="#c9561a" />
      <path d="M50 84c3-22 30-24 38-9 0 16-28 25-38 9zM166 84c-3-22-30-24-38-9 0 16 28 25 38 9z" fill="#fff" />
      <path d="M62 100c-4 9-5 17-2 24M154 100c4 9 5 17 2 24" stroke="#b34a14" strokeWidth="9" fill="none" strokeLinecap="round" />
      <ellipse cx="108" cy="114" rx="34" ry="24" fill="#fff" />
      <circle cx="80" cy="88" r="9.500" fill="#2a1a10" /><circle cx="136" cy="88" r="9.500" fill="#2a1a10" /><circle cx="83.500" cy="84.500" r="3.500" fill="#fff" /><circle cx="139.500" cy="84.500" r="3.500" fill="#fff" />
      <ellipse cx="60" cy="110" rx="8" ry="5" fill="#f58f86" opacity=".6" /><ellipse cx="156" cy="110" rx="8" ry="5" fill="#f58f86" opacity=".6" />
      <ellipse cx="108" cy="103" rx="10" ry="7" fill="#2a1a10" />
      {cheer || wave ? <path d="M93 114c3 18 27 18 30 0z" fill="#8c2f2a" /> : <path d="M96 116c4 7 20 7 24 0" fill="none" stroke="#2a1a10" strokeWidth="4" strokeLinecap="round" />}
      <path d="M74 32v18c20-9 48-9 68 0V32z" fill="#22375c" /><path d="M108 4 174 28l-66 22-66-22z" fill="#2c4672" /><path d="M108 27c26 2 48 4 52 8v18" fill="none" stroke="#fbb731" strokeWidth="4" strokeLinecap="round" /><path d="M155 52h10l2 16h-14z" fill="#fbb731" />
    </svg>
  );
}
