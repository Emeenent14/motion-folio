/**
 * The site's content: content/portfolio.json, validated against lib/content-schema.ts.
 * A mistake in the JSON fails the build with a list of what to fix.
 */
import raw from "@/content/portfolio.json";
import { parsePortfolio, type Portfolio } from "./content-schema";

export * from "./content-schema";

export const defaultContent: Portfolio = parsePortfolio(raw);
