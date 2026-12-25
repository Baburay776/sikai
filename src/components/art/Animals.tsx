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

/** Habre, the red panda, in a Dhaka topi. */
export function Habre({ className = "w-40", wave = false, cheer = false }: { className?: string; wave?: boolean; cheer?: boolean }) {
  const paw = (d: string) => <path d={d} fill="none" stroke="#4a2c1d" strokeWidth="19" strokeLinecap="round" />;
  return (
    <svg viewBox="0 0 220 240" className={className} aria-hidden>
      <ellipse cx="108" cy="228" rx="72" ry="8" fill="#3a2618" opacity=".12" />
      <path d="M150 208c44 6 62-28 52-66" fill="none" stroke="#c65a26" strokeWidth="30" strokeLinecap="round" />
      <path d="M150 208c44 6 62-28 52-66" fill="none" stroke="#f0b06a" strokeWidth="30" strokeDasharray="11 17" strokeDashoffset="-12" />
      <path d="M108 122c-38 0-52 34-48 74 2 22 18 30 48 30s46-8 48-30c4-40-10-74-48-74z" fill="#c65a26" />
      <path d="M108 142c-22 0-30 22-28 46 1 17 10 25 28 25s27-8 28-25c2-24-6-46-28-46z" fill="#5a3422" />
      <ellipse cx="80" cy="222" rx="21" ry="11" fill="#4a2c1d" /><ellipse cx="136" cy="222" rx="21" ry="11" fill="#4a2c1d" />
      {cheer ? paw("M68 156 38 122") : paw("M68 152c-9 13-9 25 2 38")}
      <g className={wave ? "wave" : undefined}>{wave || cheer ? paw("M148 154l32-36") : paw("M148 152c9 13 9 25-2 38")}</g>
      <path d="M50 60 48 22l36 18zM166 60l2-38-36 18z" fill="#fff" stroke="#a8441c" strokeWidth="7" strokeLinejoin="round" />
      <ellipse cx="108" cy="88" rx="66" ry="54" fill="#c65a26" />
      <path d="M52 82c3-22 28-24 36-9 0 16-26 25-36 9zM164 82c-3-22-28-24-36-9 0 16 26 25 36 9z" fill="#fff" />
      <path d="M66 98c-6 10-8 20-4 28M150 98c6 10 8 20 4 28" stroke="#8f3a17" strokeWidth="9" fill="none" strokeLinecap="round" />
      <ellipse cx="108" cy="113" rx="33" ry="24" fill="#fff" />
      <circle cx="80" cy="86" r="8" fill="#2a1a10" /><circle cx="136" cy="86" r="8" fill="#2a1a10" /><circle cx="83" cy="83" r="2.800" fill="#fff" /><circle cx="139" cy="83" r="2.800" fill="#fff" />
      <ellipse cx="108" cy="102" rx="10" ry="7" fill="#2a1a10" />
      {cheer ? <path d="M95 114c3 16 23 16 26 0z" fill="#8c2f2a" /> : <path d="M96 115c4 7 20 7 24 0" fill="none" stroke="#2a1a10" strokeWidth="4" strokeLinecap="round" />}
      <path d="M74 44 82 12c16-8 42-6 56 4l4 28c-20-8-48-8-68 0z" fill="#d6455a" /><path d="M74 44c20-8 48-8 68 0l-1-9c-20-7-46-7-65 0z" fill="#7b2440" />
      <path d="m88 26 7-8 7 8-7 8zM106 24l7-8 7 8-7 8zM123 27l6-7 6 7-6 6z" fill="#fbd35c" />
    </svg>
  );
}
