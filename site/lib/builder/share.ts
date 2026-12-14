/**
 * Share links carry the whole portfolio in the URL hash (#c=…), compressed.
 * The hash never reaches the server, so nothing is stored anywhere.
 */
async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream) {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

function toBase64Url(bytes: Uint8Array) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export async function encodeShare(content: unknown): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(content));
  return toBase64Url(await pipe(json, new CompressionStream("deflate-raw")));
}

export async function decodeShare(code: string): Promise<unknown> {
  const bytes = await pipe(fromBase64Url(code), new DecompressionStream("deflate-raw"));
  return JSON.parse(new TextDecoder().decode(bytes));
}

/** The code from a "#c=…" hash, if there is one. */
export function shareCodeFromHash(hash: string): string | null {
  const m = /[#&]c=([A-Za-z0-9_-]+)/.exec(hash);
  return m ? m[1] : null;
}
