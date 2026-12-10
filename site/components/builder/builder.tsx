"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { validatePortfolio, type ContentIssue, type Portfolio } from "@/lib/content-schema";
import { DRAFT_STORAGE_KEY, type BuilderMessage, type PreviewMessage } from "@/lib/builder/messages";
import { pathKey, setIn, type Draft, type Path } from "@/lib/builder/path";
import { encodeShare } from "@/lib/builder/share";
import { starterContent } from "@/lib/builder/starter";
import { FormProvider } from "./fields";
import { SectionEditors } from "./sections";

/** Friendlier wording for the schema's most common messages. */
function friendly(issue: ContentIssue) {
  if (/received undefined/.test(issue.message)) return "Required";
  if (/Too small: expected string to have >=1/.test(issue.message)) return "Cannot be empty";
  return issue.message;
}

type Toast = { text: string; tone?: "ok" | "error" };

export function Builder({ initial }: { initial: Draft }) {
  const [draft, setDraft] = useState<Draft>(initial);
  const [restored, setRestored] = useState(false);
  const [view, setView] = useState<"form" | "json">("form");
  const [pane, setPane] = useState<"edit" | "preview">("edit");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [toast, setToast] = useState<Toast | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // ---- restore the draft saved in this browser ----
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore after hydration
      if (saved) setDraft(JSON.parse(saved));
    } catch {
      /* ignore a corrupt or blocked store */
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      } catch {
        /* storage full or blocked: the editor still works, it just won't persist */
      }
    }, 300);
    return () => window.clearTimeout(id);
  }, [draft, restored]);

  // ---- validation ----
  const result = useMemo(() => validatePortfolio(draft), [draft]);
  const issues = useMemo(() => (result.success ? [] : result.issues), [result]);
  const errors = useMemo(() => new Map(issues.map((i) => [pathKey(i.path), friendly(i)])), [issues]);
  const lastValid = useRef<Portfolio | null>(null);

  // ---- preview iframe ----
  const post = useCallback((msg: BuilderMessage) => {
    iframeRef.current?.contentWindow?.postMessage(msg, window.location.origin);
  }, []);

  useEffect(() => {
    const onMessage = (e: MessageEvent<PreviewMessage>) => {
      if (e.origin !== window.location.origin || e.source !== iframeRef.current?.contentWindow) return;
      if (e.data?.type === "portfolio:ready" && lastValid.current) post({ type: "portfolio:content", content: lastValid.current });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [post]);

  useEffect(() => {
    if (!result.success) return;
    lastValid.current = result.data;
    post({ type: "portfolio:content", content: result.data });
  }, [result, post]);

  const update = useCallback((path: Path, value: unknown) => setDraft((d) => setIn(d, path, value)), []);
  const onSectionOpen = useCallback((target: string) => post({ type: "portfolio:scroll", target }), [post]);
  const formValue = useMemo(() => ({ draft, update, errors, onSectionOpen }), [draft, update, errors, onSectionOpen]);

  const flash = (text: string, tone: Toast["tone"] = "ok") => {
    setToast({ text, tone });
    window.setTimeout(() => setToast((t) => (t?.text === text ? null : t)), 3200);
  };

  // ---- toolbar actions ----
  const download = () => {
    const json = JSON.stringify({ $schema: "./portfolio.schema.json", ...draft }, null, 2) + "\n";
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "portfolio.json" });
    a.click();
    URL.revokeObjectURL(url);
    flash(issues.length ? "Downloaded, but it still has issues to fix before it will build" : "Downloaded portfolio.json");
  };

  const importFile = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
      setDraft(parsed);
      flash(`Loaded ${file.name}`);
    } catch {
      flash(`${file.name} isn't valid JSON`, "error");
    }
  };

  const share = async () => {
    if (!result.success) return flash("Fix the issues first, so the link shows a working page", "error");
    const url = `${window.location.origin}/preview#c=${await encodeShare(draft)}`;
    try {
      await navigator.clipboard.writeText(url);
      flash(url.length > 8000 ? "Link copied (it's long: some apps may cut it off)" : "Share link copied");
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  const replace = (next: Draft, message: string) => {
    if (!window.confirm(`${message} Your current edits will be replaced.`)) return;
    setDraft(next);
  };

  return (
    <div className="flex h-dvh flex-col bg-bg text-text">
      {/* ---------- header ---------- */}
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-hairline bg-white/60 px-4 py-2.5 backdrop-blur">
        <div className="mr-auto flex items-center gap-3">
          <Link href="/" className="grid size-9 place-items-center rounded-full bg-ink text-[12px] font-bold text-white" aria-label="Back to the portfolio">
            ←
          </Link>
          <div className="leading-tight">
            <h1 className="text-[15px] font-semibold text-ink">Portfolio builder</h1>
            <p className="text-[12px] text-muted">Edits save in this browser only</p>
          </div>
        </div>
        <Status count={issues.length} />
        <div className="flex flex-wrap gap-1.5">
          <ToolButton onClick={() => fileRef.current?.click()}>Import</ToolButton>
          <ToolButton onClick={download}>Download JSON</ToolButton>
          <ToolButton onClick={share} primary>
            Copy share link
          </ToolButton>
          <Menu
            items={[
              { label: "Start from a blank template", onClick: () => replace(starterContent as Draft, "Start from the blank template?") },
              { label: "Reset to this site's content", onClick: () => replace(initial, "Reset to this site's content?") },
              { label: "Open preview in a new tab", onClick: () => window.open("/preview", "_blank") },
            ]}
          />
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void importFile(f);
            e.target.value = "";
          }}
        />
      </header>

      {/* small screens: switch between editor and preview */}
      <div className="flex gap-1 border-b border-hairline p-2 lg:hidden" role="tablist">
        {(["edit", "preview"] as const).map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={pane === p}
            onClick={() => setPane(p)}
            className={`flex-1 rounded-full py-1.5 text-[13px] font-medium ${pane === p ? "bg-ink text-white" : "text-ink"}`}
          >
            {p === "edit" ? "Edit" : "Preview"}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1">
        {/* ---------- editor ---------- */}
        <aside className={`${pane === "edit" ? "flex" : "hidden"} w-full flex-col border-r border-hairline lg:flex lg:w-[440px] lg:shrink-0`}>
          <div className="flex items-center gap-1 px-4 pt-3" role="tablist" aria-label="Editor mode">
            {(["form", "json"] as const).map((v) => (
              <button
                key={v}
                role="tab"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={`rounded-full px-3 py-1 text-[12.5px] font-medium ${view === v ? "bg-ink/[0.08] text-ink" : "text-muted hover:text-ink"}`}
              >
                {v === "form" ? "Form" : "JSON"}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-10 pt-3">
            {issues.length > 0 && <IssueList issues={issues} />}
            {view === "form" ? (
              <FormProvider value={formValue}>
                <SectionEditors />
              </FormProvider>
            ) : (
              <JsonEditor draft={draft} onChange={setDraft} />
            )}
          </div>
        </aside>

        {/* ---------- preview ---------- */}
        <section className={`${pane === "preview" ? "flex" : "hidden"} min-w-0 flex-1 flex-col lg:flex`} aria-label="Live preview">
          <div className="flex items-center justify-between gap-3 px-4 py-2 text-[12px] text-muted">
            <span>{issues.length ? "Showing the last version without issues" : "Live preview"}</span>
            <div className="hidden gap-1 lg:flex" role="group" aria-label="Preview size">
              {(["desktop", "mobile"] as const).map((d) => (
                <button
                  key={d}
                  aria-pressed={device === d}
                  onClick={() => setDevice(d)}
                  className={`rounded-full px-3 py-1 font-medium ${device === d ? "bg-ink/[0.08] text-ink" : "hover:text-ink"}`}
                >
                  {d === "desktop" ? "Desktop" : "Phone"}
                </button>
              ))}
            </div>
          </div>
          <div className="flex min-h-0 flex-1 justify-center px-4 pb-4">
            <iframe
              ref={iframeRef}
              src="/preview?embed=1"
              title="Portfolio preview"
              className="h-full rounded-[14px] border border-hairline bg-bg shadow-[0_10px_40px_-20px_rgba(28,31,51,.35)] transition-[width] duration-300"
              style={{ width: device === "mobile" ? 390 : "100%" }}
            />
          </div>
        </section>
      </div>

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-full px-4 py-2 text-[13px] font-medium text-white shadow-lg ${
            toast.tone === "error" ? "bg-[#c4320a]" : "bg-ink"
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}

function Status({ count }: { count: number }) {
  return count === 0 ? (
    <span className="flex items-center gap-1.5 text-[12.5px] text-muted">
      <span className="size-2 rounded-full bg-[#2f9e44]" /> Ready to download
    </span>
  ) : (
    <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#c4320a]">
      <span className="size-2 rounded-full bg-[#c4320a]" /> {count} {count === 1 ? "issue" : "issues"} to fix
    </span>
  );
}

function IssueList({ issues }: { issues: ContentIssue[] }) {
  return (
    <div className="mb-3 rounded-[12px] border border-[#c4320a]/25 bg-[#fff4ef] p-3 text-[12.5px] text-[#8a2a0c]">
      <p className="font-semibold">Fix these to update the preview:</p>
      <ul className="mt-1.5 space-y-0.5">
        {issues.slice(0, 6).map((i) => (
          <li key={pathKey(i.path)}>
            <span className="font-mono text-[11.5px]">{pathKey(i.path) || "(file)"}</span>: {friendly(i)}
          </li>
        ))}
        {issues.length > 6 && <li>…and {issues.length - 6} more</li>}
      </ul>
    </div>
  );
}

function JsonEditor({ draft, onChange }: { draft: Draft; onChange: (d: Draft) => void }) {
  // local text so half-typed JSON isn't thrown away; mounted fresh each time the tab opens
  const [text, setText] = useState(() => JSON.stringify(draft, null, 2));
  const [parseError, setParseError] = useState<string | null>(null);
  return (
    <div>
      <p className="mb-2 text-[12.5px] text-muted">The same content as the form, as it will be saved in content/portfolio.json.</p>
      <textarea
        aria-label="Portfolio JSON"
        spellCheck={false}
        className="h-[70vh] w-full resize-none rounded-[12px] border border-hairline bg-white p-3 font-mono text-[12px] leading-relaxed text-ink outline-none focus:border-ink/40"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          try {
            const parsed = JSON.parse(e.target.value);
            if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("The file must be one JSON object");
            setParseError(null);
            onChange(parsed);
          } catch (err) {
            setParseError((err as Error).message);
          }
        }}
      />
      {parseError && <p className="mt-1.5 text-[12px] text-[#c4320a]">Not valid JSON yet: {parseError}</p>}
    </div>
  );
}

function ToolButton({ onClick, primary, children }: { onClick: () => void; primary?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-8 rounded-full px-3.5 text-[12.5px] font-medium transition-colors ${
        primary ? "bg-ink text-white hover:bg-ink-2" : "border border-hairline bg-white text-ink hover:bg-ink/[0.04]"
      }`}
    >
      {children}
    </button>
  );
}

function Menu({ items }: { items: { label: string; onClick: () => void }[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="More actions"
        onClick={() => setOpen(!open)}
        className="grid size-8 place-items-center rounded-full border border-hairline bg-white text-[16px] leading-none text-ink hover:bg-ink/[0.04]"
      >
        ⋯
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-10 z-50 w-[240px] rounded-[12px] border border-hairline bg-white p-1 shadow-lg">
          {items.map((it) => (
            <button
              key={it.label}
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                it.onClick();
              }}
              className="block w-full rounded-[8px] px-3 py-2 text-left text-[13px] text-ink hover:bg-ink/[0.05]"
            >
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
