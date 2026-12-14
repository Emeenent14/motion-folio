"use client";

import { ICON_KEYS } from "@/lib/icon-keys";
import { ILLUSTRATIONS } from "@/lib/content-schema";
import {
  ColorField,
  Group,
  HeadingField,
  ItemList,
  Lines,
  NumberField,
  Pair,
  Row,
  Section,
  Select,
  Text,
  TextArea,
  Toggle,
  useField,
} from "./fields";

type Labelled = { label?: string; value?: string };
type Titled = { title?: string };

/** Every editor section, in page order. */
export function SectionEditors() {
  return (
    <div className="space-y-3">
      <ProfileSection />
      <LinksSection />
      <AboutSection />
      <IdCardSection />
      <SkillsSection />
      <ProjectsSection />
      <CertificationsSection />
      <ExperienceSection />
      <AchievementsSection />
      <ContactSection />
    </div>
  );
}

function ProfileSection() {
  return (
    <Section title="Profile & hero" path={[["profile"], ["meta"]]} target="#hero" defaultOpen>
      <Row>
        <Text path={["profile", "name"]} label="Full name" placeholder="Ada Okafor" />
        <Text path={["profile", "firstName"]} label="First name" placeholder="Ada" />
      </Row>
      <Row>
        <Text path={["profile", "role"]} label="Role" placeholder="Product Engineer" />
        <Text path={["profile", "initials"]} label="Initials" hint="Logo badge; from your name if empty" placeholder="AO" />
      </Row>
      <Pair
        path={["profile", "roleLines"]}
        label="Hero headline"
        hint="The big two-line title. Leave empty to split your role in half."
        placeholders={["Product", "Engineer"]}
      />
      <Text path={["profile", "tagline"]} label="Tagline" hint="Small line under the headline" />
      <Text path={["profile", "heroWord"]} label="Background word" hint="Giant faded word behind the hero; your first name if empty" />
      <Text path={["profile", "motto"]} label="Motto" hint="Quote under Quick Facts and in the footer" />
      <Group title="Browser tab & search">
        <Text path={["meta", "title"]} label="Page title" />
        <TextArea path={["meta", "description"]} label="Description" rows={2} />
        <Text path={["meta", "year"]} label="Year" hint="Footer copyright and ID card" />
      </Group>
    </Section>
  );
}

function LinksSection() {
  return (
    <Section title="Links & media" path={[["links"], ["media"]]} target="#contact">
      <Text path={["links", "email"]} label="Email" type="email" />
      <Row>
        <Text path={["links", "github"]} label="GitHub" placeholder="https://github.com/you" hint="Button hidden when empty" />
        <Text path={["links", "linkedin"]} label="LinkedIn" placeholder="https://linkedin.com/in/you" hint="Button hidden when empty" />
      </Row>
      <Row>
        <Text path={["links", "resume"]} label="Résumé" placeholder="/resume.pdf" hint="A file in /public, or a full URL" />
        <Text path={["links", "resumeFileName"]} label="Download as" placeholder="Your-Name-Resume.pdf" />
      </Row>
      <Group title="Media (optional)">
        <Text
          path={["media", "idPhoto"]}
          label="ID card photo"
          emptyValue={null}
          placeholder="/me.jpg"
          hint="Head-and-shoulders photo. The illustration is used when empty."
        />
        <Row>
          <Text path={["media", "heroVideo"]} label="Hero video" emptyValue={null} placeholder="/hero.mp4" hint="On a white background" />
          <Text path={["media", "heroPoster"]} label="Video poster" emptyValue={null} placeholder="/hero.jpg" />
        </Row>
      </Group>
    </Section>
  );
}

function AboutSection() {
  return (
    <Section title="About" path={[["about"]]} target="#about">
      <HeadingField path={["about", "heading"]} defaults={["Hi, I'm", "First name."]} />
      <TextArea path={["about", "lead"]} label="Intro" rows={4} />
      <TextArea path={["about", "secondary"]} label="Second paragraph" rows={2} hint="Optional" />
      <ItemList<Labelled>
        path={["about", "facts"]}
        label="Quick facts"
        max={8}
        itemLabel={(f) => (f.label ? `${f.label}: ${f.value ?? ""}` : "")}
        newItem={() => ({ label: "Label", value: "Value" })}
      >
        {(p) => (
          <Row>
            <Text path={[...p, "label"]} label="Label" />
            <Text path={[...p, "value"]} label="Value" />
          </Row>
        )}
      </ItemList>
    </Section>
  );
}

function IdCardSection() {
  return (
    <Section title="ID card" path={[["idCard"]]} target="#about">
      <Row>
        <Text path={["idCard", "title"]} label="Card title" placeholder="DEVELOPER ID" />
        <Text path={["idCard", "strapText"]} label="Lanyard text" hint="NAME · ROLE if empty" />
      </Row>
      <ItemList<Labelled>
        path={["idCard", "fields"]}
        label="Front fields"
        max={3}
        compact
        itemLabel={(f) => f.label ?? ""}
        newItem={() => ({ label: "LABEL", value: "Value" })}
      >
        {(p) => (
          <Row>
            <Text path={[...p, "label"]} label="Label" />
            <Text path={[...p, "value"]} label="Value" />
          </Row>
        )}
      </ItemList>
      <Text path={["idCard", "backTitle"]} label="Back title" placeholder="What I am" />
      <ItemList<Titled>
        path={["idCard", "backRows"]}
        label="Back rows"
        max={6}
        itemLabel={(r) => r.title ?? ""}
        newItem={() => ({ title: "Title", sub: "Detail" })}
      >
        {(p) => (
          <Row>
            <Text path={[...p, "title"]} label="Title" />
            <Text path={[...p, "sub"]} label="Detail" />
          </Row>
        )}
      </ItemList>
    </Section>
  );
}

function SkillsSection() {
  const families = useField<{ name?: string }[]>(["skills", "families"]).value ?? [];
  const familyNames = families.map((f) => f.name ?? "").filter(Boolean);
  return (
    <Section title="Skills" path={[["skills"]]} target="#skills">
      <HeadingField path={["skills", "heading"]} defaults={["The periodic table", "of my stack."]} />
      <ItemList<{ name?: string }>
        path={["skills", "families"]}
        label="Families"
        max={8}
        min={1}
        itemLabel={(f) => f.name ?? ""}
        newItem={() => ({ name: "New family", swatch: "#9a8f8a" })}
      >
        {(p) => (
          <>
            <Row>
              <Text path={[...p, "name"]} label="Name" hint="Renaming? Update the skills that use it." />
              <ColorField path={[...p, "swatch"]} label="Colour" />
            </Row>
            <Toggle path={[...p, "ring"]} label="Outlined" hint="Unfilled tiles, for very light colours" />
          </>
        )}
      </ItemList>
      <ItemList<{ name?: string; sym?: string }>
        path={["skills", "items"]}
        label="Skills"
        max={40}
        min={1}
        itemLabel={(s) => (s.sym ? `${s.sym} · ${s.name ?? ""}` : (s.name ?? ""))}
        newItem={() => ({ sym: "Nw", name: "New skill", family: familyNames[0] ?? "" })}
      >
        {(p) => (
          <>
            <Row>
              <Text path={[...p, "name"]} label="Name" />
              <Text path={[...p, "sym"]} label="Symbol" hint="1–3 letters on the tile" />
            </Row>
            <Row>
              <Select path={[...p, "family"]} label="Family" options={familyNames} />
              <Select path={[...p, "icon"]} label="Logo" options={ICON_KEYS} allowEmpty />
            </Row>
            <ColorField path={[...p, "bg"]} label="Tile colour" optional hint="The family colour when empty" />
          </>
        )}
      </ItemList>
    </Section>
  );
}

function ProjectsSection() {
  return (
    <Section title="Projects" path={[["projects"]]} target="#work">
      <Text path={["projects", "label"]} label="Small label" placeholder="Selected Work" />
      <HeadingField path={["projects", "heading"]} defaults={["Things I've", "built."]} />
      <TextArea path={["projects", "intro"]} label="Intro" rows={2} />
      <ItemList<Titled>
        path={["projects", "items"]}
        label="Projects"
        max={6}
        min={1}
        itemLabel={(p) => p.title ?? ""}
        newItem={() => ({ title: "New project", description: "What it does.", tech: [] })}
      >
        {(p) => (
          <>
            <Row>
              <Text path={[...p, "title"]} label="Title" />
              <Text path={[...p, "titleAccent"]} label="Title accent" hint="Italic text after the title" />
            </Row>
            <Text path={[...p, "eyebrow"]} label="Eyebrow" placeholder="Category · Platform" />
            <TextArea path={[...p, "description"]} label="Description" rows={3} />
            <Row>
              <Lines path={[...p, "bullets"]} label="Highlights" hint="One per line, up to 6" />
              <Lines path={[...p, "tech"]} label="Tech" hint="One per line, up to 12" />
            </Row>
            <NumberField path={[...p, "moreTech"]} label='"+N more" chip' hint="Leave empty to hide" />
            <Row>
              <Text path={[...p, "link", "href"]} label="Link" placeholder="https://github.com/…" />
              <Text path={[...p, "link", "label"]} label="Link text" placeholder="View project" />
            </Row>
            <Row>
              <Select
                path={[...p, "illustration"]}
                label="Built-in illustration"
                options={ILLUSTRATIONS}
                allowEmpty
                emptyLabel="None (use image)"
              />
              <Text path={[...p, "image"]} label="Image" placeholder="/project.png" hint="Screenshot in /public or a URL" />
            </Row>
          </>
        )}
      </ItemList>
    </Section>
  );
}

function CertificationsSection() {
  return (
    <Section title="Certifications" path={[["certifications"]]} target="#certifications">
      <HeadingField path={["certifications", "heading"]} defaults={["Always", "learning."]} />
      <TextArea path={["certifications", "intro"]} label="Intro" rows={2} />
      <ItemList<Titled>
        path={["certifications", "items"]}
        label="Certifications"
        itemLabel={(c) => c.title ?? ""}
        newItem={() => ({ title: "New certification", issuer: "Issuer" })}
      >
        {(p) => (
          <>
            <Text path={[...p, "title"]} label="Title" />
            <Row>
              <Text path={[...p, "issuer"]} label="Issuer" />
              <Text path={[...p, "href"]} label="Link" hint="Optional: makes the row clickable" />
            </Row>
          </>
        )}
      </ItemList>
    </Section>
  );
}

function ExperienceSection() {
  const next = useField<object | null>(["experience", "next"]);
  return (
    <Section title="Experience & education" path={[["experience"]]} target="#experience">
      <HeadingField path={["experience", "heading"]} defaults={["Education &", "experience."]} />
      <TextArea path={["experience", "intro"]} label="Intro" rows={2} />
      <ItemList<{ year?: string; title?: string }>
        path={["experience", "items"]}
        label="Timeline"
        itemLabel={(e) => [e.year, e.title].filter(Boolean).join(" · ")}
        newItem={() => ({ year: String(new Date().getFullYear()), tag: "EXPERIENCE", title: "Role", org: "Company" })}
      >
        {(p) => (
          <>
            <Row>
              <Text path={[...p, "year"]} label="Year" hint="Big number on the timeline" />
              <Text path={[...p, "dates"]} label="Dates" placeholder="2023 — 2025" />
            </Row>
            <Row>
              <Text path={[...p, "tag"]} label="Tag" placeholder="EXPERIENCE" />
              <div className="pt-5">
                <Toggle path={[...p, "highlight"]} label="Dark tag" />
              </div>
            </Row>
            <Row>
              <Text path={[...p, "title"]} label="Title" />
              <Text path={[...p, "org"]} label="Organisation" />
            </Row>
            <Lines path={[...p, "bullets"]} label="Bullets" rows={3} />
            <Lines path={[...p, "tags"]} label="Tags" rows={2} />
            <ItemList<Labelled>
              path={[...p, "stats"]}
              label="Stats"
              compact
              itemLabel={(s) => s.label ?? ""}
              newItem={() => ({ label: "Score", value: "100%" })}
            >
              {(sp) => (
                <Row>
                  <Text path={[...sp, "label"]} label="Label" />
                  <Text path={[...sp, "value"]} label="Value" />
                </Row>
              )}
            </ItemList>
            <Text path={[...p, "badge"]} label="Badge" hint='Optional, e.g. "Department Topper"' />
          </>
        )}
      </ItemList>
      <Group title="Closing card">
        <label className="flex items-center gap-2.5 text-[13px] font-medium text-ink">
          <input
            type="checkbox"
            className="size-4 accent-[#1c1f33]"
            checked={next.value != null}
            onChange={(e) => next.set(e.target.checked ? { title: "Your team?", text: "Open to new roles." } : null)}
          />
          Show a &ldquo;what&rsquo;s next&rdquo; card at the end
        </label>
        {next.value != null && (
          <>
            <Row>
              <Text path={["experience", "next", "label"]} label="Label" placeholder="What's next" />
              <Text path={["experience", "next", "title"]} label="Title" />
            </Row>
            <Row>
              <Text path={["experience", "next", "text"]} label="Text" />
              <Text path={["experience", "next", "cta"]} label="Button" placeholder="Let's talk" />
            </Row>
          </>
        )}
      </Group>
    </Section>
  );
}

function AchievementsSection() {
  return (
    <Section title="Achievements" path={[["achievements"]]} target="#achievements">
      <HeadingField path={["achievements", "heading"]} defaults={["Proud", "moments."]} />
      <Text path={["achievements", "closing"]} label="Closing words" placeholder="and counting" />
      <ItemList<{ name?: string }>
        path={["achievements", "items"]}
        label="Achievements"
        itemLabel={(a) => a.name ?? ""}
        newItem={() => ({ name: "New achievement", icon: "trophy", value: 1 })}
      >
        {(p) => (
          <>
            <Row>
              <Text path={[...p, "name"]} label="Name" />
              <Select path={[...p, "icon"]} label="Icon" options={ICON_KEYS} />
            </Row>
            <Row>
              <Text path={[...p, "caption"]} label="Caption" placeholder="Problems solved" />
              <Text path={[...p, "description"]} label="Description" />
            </Row>
            <div className="grid grid-cols-3 gap-2">
              <Text path={[...p, "prefix"]} label="Prefix" placeholder="Top" />
              <NumberField path={[...p, "value"]} label="Number" />
              <Text path={[...p, "suffix"]} label="Suffix" placeholder="+" />
            </div>
            <Toggle path={[...p, "count"]} label="Count up" hint="Animate from 0 as the card arrives" />
          </>
        )}
      </ItemList>
    </Section>
  );
}

function ContactSection() {
  return (
    <Section title="Contact" path={[["contact"]]} target="#contact">
      <Row>
        <Text path={["contact", "line1"]} label="First line" placeholder="Let's build" />
        <Text path={["contact", "line2"]} label="Second line" placeholder="something together." />
      </Row>
    </Section>
  );
}
