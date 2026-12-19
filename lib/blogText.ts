import { z } from "zod";

/**
 * The text format staff use for blog posts in the admin (plain text, no HTML):
 *   ## Heading                          a heading (the lines under it, in the same block, follow it)
 *   (empty line)                        starts a new paragraph
 *   - item                              a bullet list (every line of the block)
 *   1. step                             a numbered list (every line of the block)
 *   >> Line of text | Button | /link    a button card leading to the shop
 *   {{sprays}}                          the sprays-per-size table (from Admin → Inventory → Sizes on sale)
 *   [link text](/page)                  a link inside any text; only site paths (/…) and https:// are allowed
 *   {{delivery-dhaka}} / {{delivery-outside}}   today's delivery charge
 */
export type Inline = { text: string } | { link: string; href: string } | { token: "delivery-dhaka" | "delivery-outside" };
export type Block =
  | { h2: string }
  | { p: Inline[] }
  | { ul: Inline[][] }
  | { ol: Inline[][] }
  | { cta: { text: string; label: string; href: string } }
  | { sprays: true };

/** Only links that stay on the site or go to an https page (blocks javascript:, data: and the like). */
export const safeHref = (h: string): string | null => (/^\/(?!\/)[^\s]*$/.test(h) || /^https:\/\/[^\s]+$/.test(h) ? h : null);

export function inline(s: string): Inline[] {
  const out: Inline[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\{\{(delivery-dhaka|delivery-outside)\}\}/g;
  let last = 0;
  for (let m; (m = re.exec(s));) {
    if (m.index > last) out.push({ text: s.slice(last, m.index) });
    if (m[3]) out.push({ token: m[3] as "delivery-dhaka" | "delivery-outside" });
    else { const href = safeHref(m[2]); out.push(href ? { link: m[1], href } : { text: m[1] }); }
    last = re.lastIndex;
  }
  if (last < s.length) out.push({ text: s.slice(last) });
  return out;
}

function block(lines: string[]): Block[] {
  if (!lines.length) return [];
  const [first, ...rest] = lines;
  if (first.startsWith("## ")) return [{ h2: first.slice(3).trim() }, ...block(rest)];
  if (lines.length === 1 && first.trim() === "{{sprays}}") return [{ sprays: true }];
  if (first.startsWith(">> ")) {
    const [text = "", label = "", href = ""] = first.slice(3).split("|").map((x) => x.trim());
    const safe = safeHref(href);
    return safe && label ? [{ cta: { text, label, href: safe } }, ...block(rest)] : [{ p: inline(first.slice(3)) }, ...block(rest)];
  }
  if (lines.every((l) => /^- /.test(l))) return [{ ul: lines.map((l) => inline(l.slice(2).trim())) }];
  if (lines.every((l) => /^\d+\. /.test(l))) return [{ ol: lines.map((l) => inline(l.replace(/^\d+\.\s/, "").trim())) }];
  return [{ p: inline(lines.join(" ")) }];
}

/** Text typed in the admin → blocks to draw. Empty lines separate blocks. */
export const parseBlog = (text: string): Block[] =>
  text.replace(/\r/g, "").split(/\n\s*\n/).map((b) => b.split("\n").map((l) => l.trim()).filter(Boolean)).flatMap(block);

/** Admin fields of a post, shared by create and edit (validated on the server). */
export const postFields = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(140, "Keep the title under 140 characters."),
  description: z.string().trim().min(1, "Enter a one-sentence summary.").max(300, "Keep the summary under 300 characters."),
  body: z.string().trim().min(1, "The post needs some text.").max(30000, "The text is too long (max 30,000 characters)."),
  lang: z.enum(["en", "bn"]),
  published: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.").transform((d) => new Date(`${d}T00:00:00Z`)),
});

