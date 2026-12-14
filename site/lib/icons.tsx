import {
  siCodechef,
  siCplusplus,
  siCss,
  siDocker,
  siElectron,
  siExpress,
  siGeeksforgeeks,
  siGit,
  siHackerrank,
  siHtml5,
  siJavascript,
  siJsonwebtokens,
  siLeetcode,
  siMongodb,
  siMysql,
  siNodedotjs,
  siPostgresql,
  siPostman,
  siPython,
  siReact,
  siRedis,
  siSpringboot,
  siTailwindcss,
  siHubspot,
  siZendesk,
  siIntercom,
  siTrello,
  siAsana,
  siClickup,
  siZoom,
  siZapier,
  siCalendly,
  siGmail,
  siGoogledrive,
  siGoogledocs,
  siGooglesheets,
  siGooglecalendar,
  siDropbox,
  siBookingdotcom,
  siTripdotcom,
  type SimpleIcon,
} from "simple-icons";

import type { IconKey } from "./icon-keys";

export { ICON_KEYS, type IconKey } from "./icon-keys";

const SIMPLE: Partial<Record<IconKey, { icon: SimpleIcon; color?: string }>> = {
  hubspot: { icon: siHubspot },
  zendesk: { icon: siZendesk },
  intercom: { icon: siIntercom, color: "#286EFA" },
  trello: { icon: siTrello },
  asana: { icon: siAsana },
  clickup: { icon: siClickup },
  zoom: { icon: siZoom },
  zapier: { icon: siZapier },
  calendly: { icon: siCalendly },
  gmail: { icon: siGmail },
  googledrive: { icon: siGoogledrive },
  googledocs: { icon: siGoogledocs },
  googlesheets: { icon: siGooglesheets },
  googlecalendar: { icon: siGooglecalendar },
  dropbox: { icon: siDropbox },
  booking: { icon: siBookingdotcom },
  tripcom: { icon: siTripdotcom },
  cplusplus: { icon: siCplusplus },
  python: { icon: siPython },
  javascript: { icon: siJavascript, color: "#E8C900" },
  react: { icon: siReact },
  reactnative: { icon: siReact, color: "#087EA4" },
  html5: { icon: siHtml5 },
  css: { icon: siCss },
  tailwind: { icon: siTailwindcss },
  node: { icon: siNodedotjs },
  express: { icon: siExpress },
  springboot: { icon: siSpringboot },
  mongodb: { icon: siMongodb },
  postgresql: { icon: siPostgresql },
  mysql: { icon: siMysql },
  atlas: { icon: siMongodb, color: "#00684A" },
  docker: { icon: siDocker },
  git: { icon: siGit },
  redis: { icon: siRedis },
  jwt: { icon: siJsonwebtokens },
  postman: { icon: siPostman },
  electron: { icon: siElectron },
  leetcode: { icon: siLeetcode },
  codechef: { icon: siCodechef },
  gfg: { icon: siGeeksforgeeks },
  hackerrank: { icon: siHackerrank, color: "#00B84A" },
};

/** Brand colour for glows and accents. */
export function iconColor(key: IconKey): string {
  const s = SIMPLE[key];
  if (s) return s.color ?? `#${s.icon.hex}`;
  if (key === "java") return "#E76F00";
  if (key === "sql") return "#4479A1";
  if (key === "rest") return "#1c1f33";
  return "#1c1f33";
}

export function BrandIcon({ name, size = 72, className }: { name: IconKey; size?: number; className?: string }) {
  const s = SIMPLE[name];
  if (s) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden>
        <path d={s.icon.path} fill={s.color ?? `#${s.icon.hex}`} />
      </svg>
    );
  }
  const common = { width: size, height: size, className, "aria-hidden": true } as const;
  switch (name) {
    case "java":
      return (
        <svg viewBox="0 0 64 64" {...common}>
          <path d="M33 5c5 7-7 11-2 18 2 3 5 5 4 10 4-5 1-8-1-11-3-5 5-9-1-17Z" fill="#E76F00" />
          <path d="M41 15c-7 3-10 7-6 12 1 2 3 3 2 6 4-3 3-6 1-8-2-3 0-6 3-10Z" fill="#E76F00" />
          <g fill="none" stroke="#5382A1" strokeWidth="2.6" strokeLinecap="round">
            <path d="M18 37c7 2.4 21 2.4 28 0" />
            <path d="M19.5 43c6.5 2.2 18.5 2.2 25 0" />
            <path d="M46.5 37.5c6-0.5 7 6.5-1.5 8" />
            <path d="M13 51c9 4.6 29 4.6 38 0" />
            <path d="M18 57c8 2.2 20 2.2 28 0" />
          </g>
        </svg>
      );
    case "sql":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <g fill="none" stroke="#4479A1" strokeWidth="1.6">
            <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
            <path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" />
          </g>
        </svg>
      );
    case "rest":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <g fill="none" stroke="#1c1f33" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 4c-2 0-3 1-3 3v2.5c0 1-1 2-2 2.5 1 .5 2 1.5 2 2.5V17c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2.5c0 1 1 2 2 2.5-1 .5-2 1.5-2 2.5V17c0 2-1 3-3 3" />
            <circle cx="9" cy="12" r=".6" fill="#1c1f33" />
            <circle cx="12" cy="12" r=".6" fill="#1c1f33" />
            <circle cx="15" cy="12" r=".6" fill="#1c1f33" />
          </g>
        </svg>
      );
    case "trophy":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <g fill="none" stroke="#1c1f33" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
            <path d="M7 6H4.5v1.5A3 3 0 0 0 7.5 10.5M17 6h2.5v1.5a3 3 0 0 1-3 3" />
            <path d="M12 14v3M8.5 20h7M9.5 17h5v3h-5z" />
          </g>
        </svg>
      );
    case "flag":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <g fill="none" stroke="#1c1f33" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 21V4" />
            <path d="M5 4.5c4-2 7 2 11 0l2.5-1v9l-2.5 1c-4 2-7-2-11 0" />
          </g>
        </svg>
      );
    default:
      return null;
  }
}
