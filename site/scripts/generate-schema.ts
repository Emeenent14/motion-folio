/**
 * Writes content/portfolio.schema.json from lib/content-schema.ts, so editors
 * autocomplete and check content/portfolio.json as you type. Run: npm run schema
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { portfolioSchema } from "../lib/content-schema";

const out = fileURLToPath(new URL("../content/portfolio.schema.json", import.meta.url));
// "input": fields with defaults are optional in the file
const schema = z.toJSONSchema(portfolioSchema, { io: "input", unrepresentable: "any" });
writeFileSync(out, JSON.stringify({ ...schema, title: "Portfolio content" }, null, 2) + "\n");
console.log(`wrote ${out}`);
