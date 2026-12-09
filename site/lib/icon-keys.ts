/** Every icon a skill tile or achievement can use (the "icon" field in content/portfolio.json). */
export const ICON_KEYS = [
  "cplusplus", "java", "python", "javascript", "sql", "react", "reactnative", "html5", "css",
  "tailwind", "node", "express", "rest", "springboot", "mongodb", "postgresql", "mysql", "atlas",
  "docker", "git", "redis", "jwt", "postman", "electron",
  "leetcode", "codechef", "gfg", "hackerrank", "trophy", "flag",
] as const;

export type IconKey = (typeof ICON_KEYS)[number];
