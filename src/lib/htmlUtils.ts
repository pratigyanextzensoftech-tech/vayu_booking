import DOMPurify from "dompurify";

/**
 * Sanitize HTML content for safe rendering via dangerouslySetInnerHTML.
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      "h1", "h2", "h3", "h4", "h5", "h6",
      "p", "br", "hr", "span", "div",
      "strong", "b", "em", "i", "u", "s", "strike",
      "ul", "ol", "li",
      "a", "img",
      "blockquote", "pre", "code",
      "table", "thead", "tbody", "tr", "th", "td",
      "figure", "figcaption", "video", "source",
      "sub", "sup", "mark",
    ],
    ALLOWED_ATTR: [
      "href", "target", "rel", "src", "alt", "title", "width", "height",
      "class", "style", "id", "dir", "type", "colspan", "rowspan",
      "loading", "controls", "autoplay", "muted", "loop",
    ],
  });
}

/**
 * Strip all HTML tags and return plain text, optionally truncated.
 */
export function stripHtml(html: string | null | undefined, maxLength?: number): string {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  const text = doc.body.textContent || "";
  if (maxLength && text.length > maxLength) {
    return text.slice(0, maxLength).trimEnd() + "…";
  }
  return text;
}

/**
 * Extract usable HTML string from a JSONB content field.
 * Handles: raw HTML string, JSON-encoded string, or empty array.
 */
export function extractContent(content: unknown): string {
  if (typeof content === "string") return content;
  if (content === null || content === undefined) return "";
  // JSONB may store as a quoted string
  if (typeof content === "object") {
    // Empty array []
    if (Array.isArray(content) && content.length === 0) return "";
    // Try JSON stringified string
    const str = JSON.stringify(content);
    if (str.startsWith('"') && str.endsWith('"')) {
      try { return JSON.parse(str); } catch { return ""; }
    }
  }
  return String(content);
}
