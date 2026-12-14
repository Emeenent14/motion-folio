import type { ReactNode } from "react";
import type { Portfolio } from "@/lib/content";
import { About } from "./about";
import { Achievements } from "./achievements";
import { Backdrop } from "./backdrop";
import { Certifications } from "./certifications";
import { SiteChrome } from "./chrome";
import { Contact } from "./contact";
import { ContentProvider } from "./content";
import { Experience } from "./experience";
import { Hero } from "./hero";
import { SiteProvider } from "./providers";
import { Skills } from "./skills";
import { Work } from "./work";

/** The whole one-page portfolio for a given content object. */
export function PortfolioPage({ content, children }: { content: Portfolio; children?: ReactNode }) {
  return (
    <ContentProvider value={content}>
      <SiteProvider>
        <Backdrop />
        <SiteChrome />
        <main className="overflow-x-clip">
          <Hero />
          <About />
          <Skills />
          <Work />
          <Certifications />
          <Experience />
          <Achievements />
          <Contact />
        </main>
        {children}
      </SiteProvider>
    </ContentProvider>
  );
}
