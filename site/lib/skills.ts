import type { IconKey } from "./icons";

export type Family = "Languages" | "Frontend" | "Backend" | "Databases" | "Tools" | "Core";

export const FAMILIES: { name: Family; swatch: string; ring?: boolean }[] = [
  { name: "Languages", swatch: "#1c1f36" },
  { name: "Frontend", swatch: "#5b5662" },
  { name: "Backend", swatch: "#9a8f8a" },
  { name: "Databases", swatch: "#c5b8b3" },
  { name: "Tools", swatch: "#ddd6c8" },
  { name: "Core", swatch: "#f7f5ef", ring: true },
];

export type Element = {
  n: number;
  sym: string;
  name: string;
  bg: string | null;
  dark: boolean;
  family: Family;
  icon?: IconKey;
};

const e = (n: number, sym: string, name: string, bg: string | null, family: Family, icon?: IconKey): Element => ({
  n,
  sym,
  name,
  bg,
  dark: n <= 10,
  family,
  icon,
});

export const ELEMENTS: Element[] = [
  e(1, "C++", "C++", "#1b1e37", "Languages", "cplusplus"),
  e(2, "Jv", "Java", "#1d2038", "Languages", "java"),
  e(3, "Py", "Python", "#1d2038", "Languages", "python"),
  e(4, "Js", "JavaScript", "#1d2038", "Languages", "javascript"),
  e(5, "Sq", "SQL", "#1f2239", "Languages", "sql"),
  e(6, "Re", "React.js", "#26293f", "Frontend", "react"),
  e(7, "Rn", "React Native", "#2a2d42", "Frontend", "reactnative"),
  e(8, "Ht", "HTML", "#2e3144", "Frontend", "html5"),
  e(9, "Cs", "CSS", "#6a656c", "Frontend", "css"),
  e(10, "Tw", "Tailwind CSS", "#6b666d", "Frontend", "tailwind"),
  e(11, "No", "Node.js", "#9a8f8a", "Backend", "node"),
  e(12, "Ex", "Express.js", "#9d928c", "Backend", "express"),
  e(13, "Ra", "REST APIs", "#a1958f", "Backend", "rest"),
  e(14, "Sb", "Spring Boot", "#a49891", "Backend", "springboot"),
  e(15, "Mg", "MongoDB", "#b3a79f", "Databases", "mongodb"),
  e(16, "Pg", "PostgreSQL", "#b8aca4", "Databases", "postgresql"),
  e(17, "My", "MySQL", "#c5b8b3", "Databases", "mysql"),
  e(18, "Ma", "MongoDB Atlas", "#c7b9b8", "Databases", "atlas"),
  e(19, "Dk", "Docker", "#d8d0c4", "Tools", "docker"),
  e(20, "Gt", "Git", "#dad2c7", "Tools", "git"),
  e(21, "Rd", "Redis", "#ddd5ca", "Tools", "redis"),
  e(22, "Jw", "JWT", "#e0d9ce", "Tools", "jwt"),
  e(23, "Pm", "Postman", "#e3dcd2", "Tools", "postman"),
  e(24, "El", "Electron", "#e5dfd5", "Tools", "electron"),
  e(25, "Ds", "Data Structures", null, "Core"),
  e(26, "Al", "Algorithms", null, "Core"),
  e(27, "Op", "OOP", null, "Core"),
  e(28, "Sd", "System Design", null, "Core"),
  e(29, "Ad", "API Design", null, "Core"),
  e(30, "Ai", "Artificial Intelligence", null, "Core"),
  e(31, "Ml", "Machine Learning", null, "Core"),
  e(32, "Dt", "Data Science", null, "Core"),
];
