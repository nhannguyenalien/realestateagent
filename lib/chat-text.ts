// Our listing pages: every reply comes with cards that already open them.
const listingUrl = /^https?:\/\/(?:[a-z0-9-]+\.)*(?:estatein-real-estate\.pages\.dev|realestate\.schoolsai\.work)\/properties\//i;

// The chat bubble shows plain text, so Markdown markers and link syntax would be read literally.
function toPlainText(text: string): string {
  return text
    // [label](url): keep the label; add the address only when it is not one of our listing pages.
    .replace(/\[([^\]\n]*)\]\(\s*<?(https?:\/\/(?:[^\s()<>]|\([^\s()]*\))+)>?(?:\s+"[^"\n]*")?\s*\)/g, (_, label: string, url: string) => {
      const name = /^https?:\/\//i.test(label) ? "" : label;
      if (listingUrl.test(url)) return name;
      return name ? `${name}: ${url}` : url;
    })
    // Bare listing addresses, with any brackets around them.
    .replace(/[ \t]*[(<]?https?:\/\/[^\s<>()]+[)>]?/g, (found: string) => {
      const url = found.trim().replace(/^[(<]/, "");
      if (!listingUrl.test(url)) return found;
      return url.match(/[.,;:!?]+$/)?.[0] || "";
    })
    .replace(/^[ \t]{0,3}#{1,6}[ \t]+/gm, "")
    .replace(/^([ \t]*)\*[ \t]+/gm, "$1- ")
    .replace(/(?<![\p{L}\p{N}*])(\*{1,3})(?=[^\s*])([^\n]*?[^\s*])\1(?![\p{L}\p{N}*])/gu, "$2")
    .replace(/(?<![\p{L}\p{N}_/])__(?=\S)([^\n]*?\S)__(?![\p{L}\p{N}_])/gu, "$1")
    .replace(/`([^`\n]+)`/g, "$1")
    .replace(/[ \t]+$/gm, "");
}

/** Plain text for the chat bubble. Media is rendered from database-backed cards, never from generated image markup. */
export function cleanAdvisorText(text: string): string {
  const normalized = text.replace(/\\([()[\]])/g, "$1");
  let result = "", cursor = 0;
  const image = /!\[[^\]]*\]\s*\(/g;
  let match: RegExpExecArray | null;
  while ((match = image.exec(normalized))) {
    result += normalized.slice(cursor, match.index);
    let end = image.lastIndex, depth = 1;
    while (end < normalized.length && depth) {
      const char = normalized[end++];
      if (char === "(") depth++;
      else if (char === ")") depth--;
    }
    cursor = depth ? normalized.indexOf("\n", image.lastIndex) : end;
    if (cursor < 0) cursor = normalized.length;
    image.lastIndex = cursor;
  }
  const withoutImages = (result + normalized.slice(cursor))
    .replace(/!\[[^\]]*\]\s*\[[^\]]*\]/g, "")
    .replace(/<img\b[^>]*>/gi, "");
  return toPlainText(withoutImages).replace(/\n[ \t]*\n(?:[ \t]*\n)+/g, "\n\n").trim();
}
