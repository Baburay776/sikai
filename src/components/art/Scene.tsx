/** Himalayan storybook scenery. Dawn for Classes 1-3, dusk for Classes 4-5. */
export function Scene({ dusk = false, flags = false, className = "" }: { dusk?: boolean; flags?: boolean; className?: string }) {
  const c = dusk
    ? { sky: "#5d5a93", glow: "#f4a56a", far: "#8583b8", snow: "#f7e6e4", mid: "#4d5f86", near: "#3f6a63", front: "#2f544c", line: "#5d8a7a" }
    : { sky: "#ffd98a", glow: "#fff0c4", far: "#c9bde6", snow: "#ffffff", mid: "#a9cf9a", near: "#8abf7c", front: "#6caa63", line: "#bfe0ad" };
  return (
    <svg viewBox="0 0 800 320" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <rect width="800" height="320" fill={c.sky} />
      <circle cx="610" cy="120" r="90" fill={c.glow} opacity=".5" /><circle cx="610" cy="120" r="46" fill={c.glow} />
      {dusk && [[80, 40], [170, 80], [260, 30], [380, 60], [480, 28], [720, 40], [330, 100]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.500" fill="#fff" />)}
      <path d="M0 230 110 110l60 58 90-104 96 110 70-62 90 90 80-70 90 78 114-60v140H0z" fill={c.far} />
      <path d="m260 64 42 49-18 8-22-14-20 18-22-12zM110 110l28 27-14 6-14-8-16 10-10-6zM426 112l28 28-15 3-13-8-12 9-12-10z" fill={c.snow} />
      <path d="M0 236c120-50 230-30 330 0s250 30 470-24v108H0z" fill={c.mid} />
      <path d="M0 274c160-44 300-22 430 4s240 14 370-22v64H0z" fill={c.near} />
      <path d="M470 262c90 12 200 2 330-32M500 276c90 8 190 0 300-28M540 290c80 4 170-4 260-24" fill="none" stroke={c.line} strokeWidth="4" />
      <path d="M0 304c200-26 420-18 800 0v16H0z" fill={c.front} />
      <g transform="translate(690 208)"><path d="M0 20h40v28H0z" fill="#f6dcae" /><path d="M0 36h40v12H0z" fill="#c8693a" /><path d="m-7 22 27-20 27 20z" fill="#7a4a2c" /><rect x="15" y="30" width="10" height="18" fill="#5a3a24" /></g>
      {flags && <path d="M0 46c120 46 270 46 420 0" fill="none" stroke="#7a5a44" strokeWidth="2" />}
      {flags && ["#4f9fce", "#fff", "#e4523f", "#6fae5c", "#fcc53f", "#4f9fce", "#fff", "#e4523f"].map((f, i) => {
        const x = 28 + i * 48, u = x / 420, y = 46 + 4 * u * (1 - u) * 34;
        return <rect key={i} x={x} y={y} width="26" height="20" fill={f} opacity=".92" />;
      })}
    </svg>
  );
}
