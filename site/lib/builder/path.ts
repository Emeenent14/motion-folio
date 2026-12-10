/** Immutable get/set by path for the builder's JSON draft. */
export type Path = (string | number)[];
export type Draft = Record<string, unknown>;

export const pathKey = (path: Path) => path.join(".");

export function getIn(obj: unknown, path: Path): unknown {
  let cur = obj;
  for (const k of path) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string | number, unknown>)[k];
  }
  return cur;
}

/** Returns a copy of `obj` with `value` at `path`. `undefined` removes the key (array items are kept). */
export function setIn<T>(obj: T, path: Path, value: unknown): T {
  if (path.length === 0) return value as T;
  const [k, ...rest] = path;
  const isIndex = typeof k === "number";
  const base: Record<string | number, unknown> | unknown[] = Array.isArray(obj)
    ? [...obj]
    : obj && typeof obj === "object"
      ? { ...(obj as object) }
      : isIndex
        ? []
        : {};
  let next = setIn((base as Record<string | number, unknown>)[k], rest, value);
  // clearing the last field of a nested object (e.g. a project's link) removes the object too
  if (value === undefined && isEmptyObject(next)) next = undefined;
  if (next === undefined && !Array.isArray(base)) delete (base as Record<string, unknown>)[k as string];
  else (base as Record<string | number, unknown>)[k] = next;
  return base as T;
}

function isEmptyObject(v: unknown) {
  return v !== null && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length === 0;
}
