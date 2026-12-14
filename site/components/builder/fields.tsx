"use client";

import { createContext, useContext, useId, useState, type ReactNode } from "react";
import { getIn, pathKey, type Draft, type Path } from "@/lib/builder/path";

type FormContextValue = {
  draft: Draft;
  update: (path: Path, value: unknown) => void;
  /** Validation messages keyed by dotted path. */
  errors: Map<string, string>;
  /** Called when a section opens, so the preview can scroll to it. */
  onSectionOpen?: (target: string) => void;
};

const FormContext = createContext<FormContextValue | null>(null);
export const FormProvider = FormContext.Provider;

function useForm() {
  const ctx = useContext(FormContext);
  if (!ctx) throw new Error("Builder fields must be inside <FormProvider>");
  return ctx;
}

/** Value, setter and error for one path in the draft. */
export function useField<T = unknown>(path: Path) {
  const { draft, update, errors } = useForm();
  return {
    value: getIn(draft, path) as T | undefined,
    set: (v: unknown) => update(path, v),
    error: errors.get(pathKey(path)),
  };
}

function errorsUnder(errors: Map<string, string>, path: Path) {
  const prefix = pathKey(path);
  let n = 0;
  for (const k of errors.keys()) if (k === prefix || k.startsWith(prefix + ".")) n++;
  return n;
}

/* ---------------- layout ---------------- */

const inputClass =
  "w-full rounded-[10px] border border-hairline bg-white px-3 text-[14px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ghost focus:border-ink/40 focus:shadow-[0_0_0_3px_rgba(28,31,51,.08)] aria-[invalid=true]:border-[#c4320a]/60";

function FieldShell({
  id,
  label,
  hint,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-[12.5px] font-medium text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-err`} className="mt-1 text-[12px] leading-snug text-[#c4320a]">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-[12px] leading-snug text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

/** Lays fields out side by side. */
export function Row({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>;
}

/* ---------------- primitives ---------------- */

type Common = { path: Path; label: string; hint?: string; placeholder?: string; className?: string };

/**
 * Single-line text. When cleared, the key is removed (so schema defaults apply),
 * or set to `emptyValue` when given (e.g. null for media slots).
 */
export function Text({ emptyValue, type = "text", ...p }: Common & { emptyValue?: null | ""; type?: "text" | "email" | "url" }) {
  const id = useId();
  const f = useField<string | null>(p.path);
  return (
    <FieldShell id={id} label={p.label} hint={p.hint} error={f.error} className={p.className}>
      <input
        id={id}
        type={type}
        className={`${inputClass} h-9`}
        value={f.value ?? ""}
        placeholder={p.placeholder}
        aria-invalid={Boolean(f.error)}
        aria-describedby={f.error ? `${id}-err` : undefined}
        onChange={(e) => f.set(e.target.value === "" ? emptyValue : e.target.value)}
      />
    </FieldShell>
  );
}

export function TextArea({ rows = 3, ...p }: Common & { rows?: number }) {
  const id = useId();
  const f = useField<string>(p.path);
  return (
    <FieldShell id={id} label={p.label} hint={p.hint} error={f.error} className={p.className}>
      <textarea
        id={id}
        rows={rows}
        className={`${inputClass} resize-y py-2 leading-relaxed`}
        value={f.value ?? ""}
        placeholder={p.placeholder}
        aria-invalid={Boolean(f.error)}
        onChange={(e) => f.set(e.target.value === "" ? undefined : e.target.value)}
      />
    </FieldShell>
  );
}

export function NumberField(p: Common) {
  const id = useId();
  const f = useField<number>(p.path);
  return (
    <FieldShell id={id} label={p.label} hint={p.hint} error={f.error} className={p.className}>
      <input
        id={id}
        type="number"
        className={`${inputClass} h-9`}
        value={f.value ?? ""}
        placeholder={p.placeholder}
        aria-invalid={Boolean(f.error)}
        onChange={(e) => f.set(e.target.value === "" ? undefined : Number(e.target.value))}
      />
    </FieldShell>
  );
}

export function Toggle({ path, label, hint }: { path: Path; label: string; hint?: string }) {
  const f = useField<boolean>(path);
  return (
    <label className="flex cursor-pointer items-start gap-2.5 py-1">
      <input
        type="checkbox"
        className="mt-[3px] size-4 accent-[#1c1f33]"
        checked={Boolean(f.value)}
        onChange={(e) => f.set(e.target.checked ? true : undefined)}
      />
      <span className="leading-snug">
        <span className="block text-[13px] font-medium text-ink">{label}</span>
        {hint && <span className="block text-[12px] text-muted">{hint}</span>}
      </span>
    </label>
  );
}

export function Select({
  options,
  allowEmpty,
  emptyLabel = "None",
  ...p
}: Common & { options: readonly string[]; allowEmpty?: boolean; emptyLabel?: string }) {
  const id = useId();
  const f = useField<string>(p.path);
  const known = f.value === undefined || options.includes(f.value);
  return (
    <FieldShell id={id} label={p.label} hint={p.hint} error={f.error} className={p.className}>
      <select
        id={id}
        className={`${inputClass} h-9`}
        value={f.value ?? ""}
        aria-invalid={Boolean(f.error)}
        onChange={(e) => f.set(e.target.value === "" ? undefined : e.target.value)}
      >
        {(allowEmpty || f.value === undefined) && <option value="">{allowEmpty ? emptyLabel : "Choose…"}</option>}
        {!known && <option value={f.value}>{f.value} (unknown)</option>}
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function ColorField({ optional, ...p }: Common & { optional?: boolean }) {
  const id = useId();
  const f = useField<string>(p.path);
  const valid = typeof f.value === "string" && /^#[0-9a-fA-F]{6}$/.test(f.value);
  return (
    <FieldShell id={id} label={p.label} hint={p.hint} error={f.error} className={p.className}>
      <div className="flex gap-2">
        <input
          type="color"
          aria-label={`${p.label} picker`}
          className="h-9 w-10 shrink-0 cursor-pointer rounded-[10px] border border-hairline bg-white p-1"
          value={valid ? f.value : "#cccccc"}
          onChange={(e) => f.set(e.target.value)}
        />
        <input
          id={id}
          className={`${inputClass} h-9 font-mono`}
          value={f.value ?? ""}
          placeholder={optional ? "Default" : "#1c1f33"}
          aria-invalid={Boolean(f.error)}
          onChange={(e) => f.set(e.target.value === "" ? undefined : e.target.value)}
        />
      </div>
    </FieldShell>
  );
}

/** A list of short strings, edited as one item per line. */
export function Lines({ rows = 4, ...p }: Common & { rows?: number }) {
  const id = useId();
  const f = useField<string[]>(p.path);
  // keep the raw text locally so typing a trailing newline isn't swallowed
  const joined = (f.value ?? []).join("\n");
  const [text, setText] = useState(joined);
  const [synced, setSynced] = useState(joined);
  if (joined !== synced) {
    setSynced(joined);
    if (text.split("\n").map((s) => s.trim()).filter(Boolean).join("\n") !== joined) setText(joined);
  }
  const childError = useChildError(p.path);
  return (
    <FieldShell id={id} label={p.label} hint={p.hint ?? "One per line"} error={f.error ?? childError} className={p.className}>
      <textarea
        id={id}
        rows={rows}
        className={`${inputClass} resize-y py-2 leading-relaxed`}
        value={text}
        placeholder={p.placeholder}
        onChange={(e) => {
          setText(e.target.value);
          const items = e.target.value
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean);
          f.set(items);
        }}
      />
    </FieldShell>
  );
}

function useChildError(path: Path) {
  const { errors } = useForm();
  const prefix = pathKey(path) + ".";
  for (const [k, v] of errors) if (k.startsWith(prefix)) return v;
  return undefined;
}

/** Two short lines stored as a [first, second] pair, or removed when both are empty. */
export function Pair({ path, label, hint, placeholders }: { path: Path; label: string; hint?: string; placeholders: [string, string] }) {
  const id = useId();
  const f = useField<[string, string]>(path);
  const [a, b] = f.value ?? ["", ""];
  const childError = useChildError(path);
  const set = (na: string, nb: string) => f.set(na === "" && nb === "" ? undefined : [na, nb]);
  return (
    <FieldShell id={id} label={label} hint={hint} error={f.error ?? childError}>
      <div className="grid grid-cols-2 gap-2">
        <input id={id} className={`${inputClass} h-9`} value={a} placeholder={placeholders[0]} onChange={(e) => set(e.target.value, b)} />
        <input
          aria-label={`${label}, second line`}
          className={`${inputClass} h-9`}
          value={b}
          placeholder={placeholders[1]}
          onChange={(e) => set(a, e.target.value)}
        />
      </div>
    </FieldShell>
  );
}

/** A section heading override: "plain" + "italic serif". Clearing both restores the default. */
export function HeadingField({ path, defaults }: { path: Path; defaults: [string, string] }) {
  const f = useField<{ sans?: string; serif?: string }>(path);
  const sans = f.value?.sans ?? "";
  const serif = f.value?.serif ?? "";
  const id = useId();
  const childError = useChildError(path);
  const set = (s: string, r: string) => f.set(s === "" && r === "" ? undefined : { sans: s || defaults[0], serif: r || defaults[1] });
  return (
    <FieldShell id={id} label="Section heading" hint="Plain part, then the italic part. Leave empty for the default." error={childError}>
      <div className="grid grid-cols-2 gap-2">
        <input id={id} className={`${inputClass} h-9`} value={sans} placeholder={defaults[0]} onChange={(e) => set(e.target.value, serif)} />
        <input
          aria-label="Section heading, italic part"
          className={`${inputClass} h-9 font-serif italic`}
          value={serif}
          placeholder={defaults[1]}
          onChange={(e) => set(sans, e.target.value)}
        />
      </div>
    </FieldShell>
  );
}

/* ---------------- groups ---------------- */

/** A collapsible editor section. Opening it scrolls the preview to `target`. */
export function Section({
  title,
  path,
  target,
  defaultOpen,
  children,
}: {
  title: string;
  /** Errors under these paths are counted on the header. */
  path: Path[];
  target?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const { errors, onSectionOpen } = useForm();
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const count = path.reduce((n, p) => n + errorsUnder(errors, p), 0);
  return (
    <section className="rounded-[16px] border border-hairline bg-white/70">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
            if (!open && target) onSectionOpen?.(target);
          }}
          className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
        >
          <span className="flex-1 text-[15px] font-semibold text-ink">{title}</span>
          {count > 0 && (
            <span className="rounded-full bg-[#c4320a] px-2 py-0.5 text-[11px] font-semibold text-white">
              {count} {count === 1 ? "issue" : "issues"}
            </span>
          )}
          <span aria-hidden className="text-[18px] leading-none text-muted transition-transform duration-200" style={{ transform: open ? "rotate(45deg)" : "none" }}>
            +
          </span>
        </button>
      </h2>
      {open && <div className="space-y-3.5 border-t border-hairline px-4 pb-4 pt-3.5">{children}</div>}
    </section>
  );
}

/** Subheading inside a section. */
export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-3 pt-1">
      <legend className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">{title}</legend>
      {children}
    </fieldset>
  );
}

/** An editable list of objects: add, remove, reorder, and collapse each item. */
export function ItemList<T>({
  path,
  label,
  itemLabel,
  newItem,
  max,
  min = 0,
  compact,
  children,
}: {
  path: Path;
  label: string;
  itemLabel: (item: T, index: number) => string;
  newItem: () => T;
  max?: number;
  min?: number;
  /** Show every item open (for short, single-row items). */
  compact?: boolean;
  children: (itemPath: Path, index: number) => ReactNode;
}) {
  const { errors } = useForm();
  const f = useField<T[]>(path);
  const items = f.value ?? [];
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    const next = [...items];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    f.set(next);
    if (openIndex === from) setOpenIndex(to);
  };
  const listError = f.error;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[12.5px] font-medium text-ink">
          {label} <span className="font-normal text-muted">({items.length}{max ? ` of ${max}` : ""})</span>
        </p>
        <button
          type="button"
          disabled={max !== undefined && items.length >= max}
          onClick={() => {
            f.set([...items, newItem()]);
            setOpenIndex(items.length);
          }}
          className="rounded-full bg-ink px-3 py-1 text-[12px] font-medium text-white transition-opacity disabled:opacity-30"
        >
          + Add
        </button>
      </div>
      {listError && <p className="mb-2 text-[12px] text-[#c4320a]">{listError}</p>}
      <ol className="space-y-2">
        {items.map((item, i) => {
          const itemPath = [...path, i];
          const open = compact || openIndex === i;
          const issues = errorsUnder(errors, itemPath);
          return (
            <li key={i} className="rounded-[12px] border border-hairline bg-[#fbfaf6]">
              <div className="flex items-center gap-1 py-1 pl-3 pr-1.5">
                {compact ? (
                  <span className="flex-1 truncate py-1 font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                ) : (
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenIndex(open ? null : i)}
                    className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left"
                  >
                    <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                    <span className="truncate text-[13.5px] font-medium text-ink">{itemLabel(item, i) || "Untitled"}</span>
                    {issues > 0 && <span className="size-2 shrink-0 rounded-full bg-[#c4320a]" aria-label={`${issues} issues`} />}
                  </button>
                )}
                <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}>
                  ↑
                </IconButton>
                <IconButton label="Move down" disabled={i === items.length - 1} onClick={() => move(i, i + 1)}>
                  ↓
                </IconButton>
                <IconButton
                  label="Remove"
                  disabled={items.length <= min}
                  onClick={() => {
                    f.set(items.filter((_, j) => j !== i));
                    setOpenIndex(null);
                  }}
                >
                  ×
                </IconButton>
              </div>
              {open && <div className="space-y-3 border-t border-hairline px-3 pb-3 pt-3">{children(itemPath, i)}</div>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-7 place-items-center rounded-full text-[14px] text-muted transition-colors hover:bg-ink/[0.06] hover:text-ink disabled:opacity-25 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}
