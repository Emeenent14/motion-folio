import { About } from "@/components/about";
import { Achievements } from "@/components/achievements";
import { Backdrop } from "@/components/backdrop";
import { Certifications } from "@/components/certifications";
import { SiteChrome } from "@/components/chrome";
import { Contact } from "@/components/contact";
import { Experience } from "@/components/experience";
import { Hero } from "@/components/hero";
import { SiteProvider } from "@/components/providers";
import { Skills } from "@/components/skills";
import { Work } from "@/components/work";

export default function Home() {
  return (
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
    </SiteProvider>
  );
}
