import type { ReactNode } from "react";
const icons: Record<string, ReactNode> = {
  home: <path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  subjects: <path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14" />,
  rewards: <path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z" />,
  settings: <><circle cx="12" cy="12" r="3.500" /><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100" /></>,
  sound: <path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12" />,
  hint: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.400-1.600 1-2.100A6 6 0 0 0 12 3z" />,
  back: <path d="m14 5-7 7 7 7" />,
  next: <path d="m10 5 7 7-7 7" />,
  check: <path d="m5 13 4.500 4.500L19 7" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  play: <path d="M8 5v14l11-7z" />,
  scan: <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8h3v3H8zM13 13h3v3h-3zM13 8h3M8 14v2" />,
  print: <path d="M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z" />,
  flag: <path d="M6 21V4M6 4h12l-3 4 3 4H6" />,
  path: <path d="M5 20c8 0 1-8 8-8s0-8 6-8" />,
  gem: <path d="M7 4h10l4 6-9 11L3 10zM3 10h18M9 10l3 11 3-11" />,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.500 8.500-2 5-5 2 2-5z" /></>,
  stars: <path d="m9 4 1.800 4L15 9l-3 3 .6 4L9 14l-3.600 2 .6-4-3-3 4.200-1zM18 14l1 2.200 2 .4-1.500 1.500.4 2.400-1.900-1.100-1.900 1.100.4-2.400L15 16.600l2-.4z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400" /></>,
  students: <><circle cx="9" cy="8" r="3.500" /><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2.300.700 3.500 2.500 3.500 5.500" /></>,
  classes: <path d="M10 4a2 2 0 1 1 4 0h5v5a2 2 0 1 1 0 4v6H5v-6a2 2 0 1 0 0-4V4z" />,
  reports: <path d="M4 20V10h4v10zM10 20V4h4v16zM16 20v-7h4v7z" />,
  bell: <path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4" />,
  marks: <path d="M5 3h10l4 4v14H5zM8 12l2 2 4-4M8 18h8" />,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.700.300-1 .800-1 1.700M12 17h.01" /></>,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="4" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m16.500 16.500 4 4" /></>,
  cap: <path d="M12 4 2 9l10 5 10-5zM6 11.500V16c3 3 9 3 12 0v-4.500M21 9.500V15" />,
  trophy: <path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 4 2 5 4 5M16 6h4c0 4-2 5-4 5M12 14v4M8 21h8l-1-3H9z" />,
  exit: <path d="M14 4H5v16h9M10 12h11M17 8l4 4-4 4" />,
  phone: <path d="M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18.500h2" />,
  // subjects
  nepali: <text x="12" y="18" textAnchor="middle" fontSize="17" fontWeight="700" stroke="none" fill="currentColor">क</text>,
  english: <text x="12" y="18" textAnchor="middle" fontSize="17" fontWeight="700" stroke="none" fill="currentColor">A</text>,
  maths: <path d="M8 4v8M4 8h8M14 8h6M5 15l6 6M11 15l-6 6M14 16h6M14 20h6" />,
  serofero: <path d="M3 11 9 6l6 5v9H3zM18 20v-6M18 14c-3 0-3.500-5 0-7 3.500 2 3 7 0 7z" />,
  science: <path d="M12 21V11M12 13c-1-5-5-7-9-6 0 5 4 8 9 6zM12 11c1-5 5-7 9-6 0 5-4 8-9 6z" />,
  social: <path d="m2 20 7-13 4 7 2-3 7 9z" />,
  health: <path d="M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z" />,
};
export function Icon({ name, className = "size-6" }: { name: string; className?: string }) {
  return <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{icons[name] ?? icons.subjects}</svg>;
}
export const SUBJECT_COLOR: Record<string, string> = {
  nepali: "#f9b5a6", english: "#a4d6ee", maths: "#fcd074", serofero: "#b7dcab", science: "#b7dcab", social: "#c3b1ec", health: "#f8bfd0",
};
export function SubjectBadge({ name, className = "size-14" }: { name: string; className?: string }) {
  return <span className={`${className} grid shrink-0 place-items-center rounded-2xl`} style={{ background: SUBJECT_COLOR[name] ?? "#fcd074" }}><Icon name={name} className="size-3/5" /></span>;
}
