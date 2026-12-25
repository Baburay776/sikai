const LEAVES: [number, number, number, string][] = [[32, 9, 0, "#f58a1f"], [22, 12, -35, "#3f9b5a"], [42, 12, 35, "#d94f3d"], [14, 19, -60, "#fbb731"], [50, 19, 60, "#3f9b5a"], [27, 19, -15, "#2f7fa8"], [38, 19, 15, "#fbb731"], [11, 28, -80, "#d94f3d"], [53, 28, 80, "#f58a1f"], [20, 26, -45, "#f58a1f"], [45, 26, 45, "#2f7fa8"], [32, 24, 0, "#3f9b5a"]];
/** The learning tree growing from an open book. */
export function TreeMark({ className = "size-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} aria-hidden>
      <path d="M32 50c-2-8-1-14 0-26M31 40c-5-3-9-7-11-13M33 38c5-3 9-7 11-12M31 34c-6-2-12-3-17-5M33 32c6-1 12-2 17-4" fill="none" stroke="#22375c" strokeWidth="3" strokeLinecap="round" />
      {LEAVES.map(([x, y, r, c]) => <path key={`${x}${y}`} d="M0-6C5-3 5 3 0 6-5 3-5-3 0-6z" fill={c} transform={`translate(${x} ${y}) rotate(${r})`} />)}
      <path d="M32 55c-7-6-16-7-26-5v5c10-2 19-1 26 5 7-6 16-7 26-5v-5c-10-2-19-1-26 5z" fill="#22375c" /><path d="M32 52c-6-5-13-6-21-5M32 52c6-5 13-6 21-5" fill="none" stroke="#f58a1f" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
export function Building({ name, className = "" }: { name: string; className?: string }) {
  return (
    <div className={`relative ${className}`} aria-hidden>
      <svg viewBox="0 0 260 200" className="size-full">
        <path d="M0 76h260v120H0z" fill="#f0c58c" /><path d="M0 66h260v12H0z" fill="#c97b45" /><path d="M64 30h132v166H64z" fill="#f8dcae" /><path d="M56 22h148v12H56z" fill="#b9663a" />
        {[10, 36, 206, 232].map((x) => [92, 138].map((y) => <g key={`${x}${y}`}><rect x={x} y={y} width="19" height="26" rx="2" fill="#fff" /><rect x={x + 2} y={y + 2} width="15" height="22" fill="#8ec7e8" /><path d={`M${x + 9.5} ${y}v26M${x} ${y + 13}h19`} stroke="#fff" strokeWidth="2" /></g>))}
        <path d="M100 196v-50h60v50z" fill="#8a4a28" /><path d="M130 146v50" stroke="#5f3118" strokeWidth="3" /><path d="M92 138h76v9H92z" fill="#b9663a" /><circle cx="124" cy="172" r="2.500" fill="#fbb731" /><circle cx="136" cy="172" r="2.500" fill="#fbb731" />
        <path d="M0 200c8-18 24-18 32-6 8-14 26-14 34 0 6-8 18-8 24 6zM170 200c8-16 22-16 30-4 8-14 26-14 34 0 8-8 20-6 26 4z" fill="#5f9e52" />
        {[14, 46, 78, 184, 214, 246].map((x, i) => <circle key={x} cx={x} cy={192 - (i % 2) * 4} r="4" fill={i % 2 ? "#f2745f" : "#fbb731"} />)}
      </svg>
      <div className="absolute inset-x-[27%] top-[19%] flex h-[48%] flex-col items-center justify-center overflow-hidden rounded-lg bg-[#fffaf0] px-1 text-center"><TreeMark className="size-8" /><span className="line-clamp-2 font-display text-[11px] font-bold leading-tight">{name}</span></div>
    </div>
  );
}
export function WingedStar({ className = "w-40" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 120" className={className} aria-hidden>
      {[1, -1].map((s) => <g key={s} transform={`translate(100 0) scale(${s} 1)`}><path d="M28 74c22-2 52-10 66-42-10 6-18 8-24 8 4-6 6-10 7-16-14 14-34 18-46 22z" fill="#ffd98a" stroke="#f0a92c" strokeWidth="3" strokeLinejoin="round" /></g>)}
      <path d="m100 8 16 34 37 5-27 26 7 37-33-18-33 18 7-37-27-26 37-5z" fill="#fcc02e" stroke="#e8951a" strokeWidth="4" strokeLinejoin="round" /><path d="m100 22 11 25 26 4" fill="none" stroke="#fff" opacity=".6" strokeWidth="4" strokeLinecap="round" />
      <circle cx="22" cy="24" r="4" fill="#a4d6ee" /><circle cx="180" cy="18" r="4" fill="#f2745f" /><circle cx="36" cy="100" r="4" fill="#c3b1ec" /><circle cx="168" cy="98" r="4" fill="#7dba72" />
    </svg>
  );
}
export function Pagoda({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 200 110" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden><path d="M0 70c40-26 70-18 100-6s60 6 100-14v60H0z" fill="#fbd18b" /><path d="M0 88c50-16 90-12 130-4s50 2 70-4v30H0z" fill="#f5b04e" /><g fill="#8a4a28"><path d="M100 22l5 12h-10zM78 46l22-14 22 14zM68 66l32-16 32 16z" /><path d="M88 46h24v6H88zM82 66h36v26H82z" fill="#b9663a" /><path d="M94 74h12v18H94z" /></g></svg>;
}
