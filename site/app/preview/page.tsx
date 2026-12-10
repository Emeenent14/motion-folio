import type { Metadata } from "next";
import { PreviewClient } from "@/components/builder/preview-client";

export const metadata: Metadata = {
  title: "Portfolio preview",
  robots: { index: false },
};

export default function PreviewPage() {
  return <PreviewClient />;
}
