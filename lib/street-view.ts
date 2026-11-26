// Only the address from Google Maps "Share > Embed a map" may go into the listing page's iframe.
// Accepts the address itself or the whole <iframe> snippet that Google offers to copy.
export function safeStreetViewUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  const address = raw.startsWith("<iframe") ? raw.match(/\ssrc="([^"]+)"/)?.[1] ?? "" : raw;
  try {
    const url = new URL(address);
    return url.origin === "https://www.google.com" && url.pathname === "/maps/embed" && url.searchParams.has("pb") ? url.href : null;
  } catch {
    return null;
  }
}
