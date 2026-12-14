"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PortfolioPage } from "@/components/portfolio";
import { useSite } from "@/components/providers";
import { validatePortfolio, type Portfolio } from "@/lib/content-schema";
import { DRAFT_STORAGE_KEY, type BuilderMessage, type PreviewMessage } from "@/lib/builder/messages";
import { decodeShare, shareCodeFromHash } from "@/lib/builder/share";

type State =
  | { status: "loading" }
  | { status: "ready"; content: Portfolio }
  | { status: "empty" }
  | { status: "invalid"; reason: string };

/**
 * Renders a portfolio that isn't the site's own content:
 * - a share link (#c=…): the content travels in the URL
 * - inside the builder's iframe (?embed=1): the builder posts each valid draft
 * - otherwise: the draft saved in this browser by the builder
 */
export function PreviewClient() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [embedded, setEmbedded] = useState(false);

  useEffect(() => {
    const code = shareCodeFromHash(window.location.hash);
    const isEmbed = new URLSearchParams(window.location.search).has("embed") && window.parent !== window;

    const show = (input: unknown, source: string) => {
      const r = validatePortfolio(input);
      setState(r.success ? { status: "ready", content: r.data } : { status: "invalid", reason: `${source} has ${r.issues.length} problem(s).` });
    };

    // a different share link pasted into the same tab only changes the hash
    const onHash = () => window.location.reload();
    window.addEventListener("hashchange", onHash);

    if (code) {
      decodeShare(code).then(
        (input) => show(input, "This link"),
        () => setState({ status: "invalid", reason: "This link is incomplete or damaged." }),
      );
      return () => window.removeEventListener("hashchange", onHash);
    }

    if (isEmbed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the environment once after hydration
      setEmbedded(true);
      const onMessage = (e: MessageEvent<BuilderMessage>) => {
        if (e.origin !== window.location.origin || e.source !== window.parent) return;
        // the builder already validated this; it arrives with defaults filled in
        if (e.data?.type === "portfolio:content") setState({ status: "ready", content: e.data.content });
      };
      window.addEventListener("message", onMessage);
      window.parent.postMessage({ type: "portfolio:ready" } satisfies PreviewMessage, window.location.origin);
      return () => {
        window.removeEventListener("message", onMessage);
        window.removeEventListener("hashchange", onHash);
      };
    }

    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) show(JSON.parse(saved), "Your saved draft");
      else setState({ status: "empty" });
    } catch {
      setState({ status: "empty" });
    }
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  if (state.status === "loading") return null;
  if (state.status !== "ready") {
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div className="max-w-[420px]">
          <p className="mono-label">Preview</p>
          <h1 className="mt-3 text-[32px] font-bold leading-tight tracking-[-0.03em] text-ink">
            {state.status === "empty" ? "Nothing to preview yet" : "This preview can't be shown"}
          </h1>
          <p className="mt-3 text-[16px] text-muted">
            {state.status === "empty" ? "Open the builder to make your own version of this portfolio." : state.reason}
          </p>
          <Link href="/builder" className="mt-6 inline-flex h-11 items-center rounded-full bg-ink px-5 text-[15px] font-medium text-white">
            Open the builder
          </Link>
        </div>
      </div>
    );
  }
  return (
    <PortfolioPage content={state.content}>
      <title>{state.content.meta.title}</title>
      {embedded && <ScrollBridge />}
    </PortfolioPage>
  );
}

/** Lets the builder scroll the preview to the section being edited. */
function ScrollBridge() {
  const { scrollTo } = useSite();
  useEffect(() => {
    const onMessage = (e: MessageEvent<BuilderMessage>) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      if (e.data?.type === "portfolio:scroll" && document.querySelector(e.data.target)) scrollTo(e.data.target);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [scrollTo]);
  return null;
}
