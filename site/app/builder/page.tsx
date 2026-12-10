import type { Metadata } from "next";
import raw from "@/content/portfolio.json";
import { Builder } from "@/components/builder/builder";
import type { Draft } from "@/lib/builder/path";

export const metadata: Metadata = {
  title: "Portfolio builder",
  description: "Make your own version of this portfolio: edit every section and download the result.",
  robots: { index: false },
};

export default function BuilderPage() {
  // the file as written (not the parsed version), so a download looks like the source
  const initial: Draft = { ...raw };
  delete initial.$schema;
  return <Builder initial={initial} />;
}
