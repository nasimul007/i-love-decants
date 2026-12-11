import "server-only";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { DELIVERY_CHARGE } from "@/lib/config";
import { money } from "@/lib/format";
import { loadCatalog } from "@/lib/server/catalog";
import { db } from "@/lib/db";
import { parseBlog, type Inline } from "@/lib/blogText";

/**
 * The blog: one question per page, answered first, then the detail. Posts live in the BlogPost table and are written in
 * Admin → Home page & content → Blog, in the plain-text format described in lib/blogText.ts.
 */
export type Post = { slug: string; title: string; description: string; body: string; lang: string; published: Date; visible: boolean; updatedAt: Date };

/** Posts readers can see, newest first. A database error shows an empty blog rather than a broken page. */
export const listPosts = (): Promise<Post[]> => db.blogPost.findMany({ where: { visible: true }, orderBy: [{ published: "desc" }, { slug: "asc" }] }).catch(() => []);
/** One visible post, or null. */
export const getPost = (slug: string): Promise<Post | null> => db.blogPost.findFirst({ where: { slug, visible: true } }).catch(() => null);
/** YYYY-MM-DD, for <time> and Google's data. */
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);

/** A call to action between paragraphs: one line and one button, leading the reader to the shop. */
function Cta({ text, href, label }: { text: string; href: string; label: string }) {
  return (
    <aside className="blog-cta">
      <p>{text}</p>
      <Link className="btn btn-primary btn-small" href={href}>{label} <span aria-hidden="true">→</span></Link>
    </aside>
  );
}

/** Sprays per size, as set in Admin → Inventory → Sizes on sale (the same numbers the shop shows). */
async function SpraysTable() {
  const { volumes, sprays } = await loadCatalog().catch(() => ({ volumes: [] as number[], sprays: {} }));
  const count = sprays as Record<number, number>;
  const rows = volumes.filter((v) => count[v] !== undefined);
  if (!rows.length) return null;
  return (
    <table className="blog-table">
      <thead><tr><th scope="col">Decant size</th><th scope="col">Sprays (about)</th></tr></thead>
      <tbody>{rows.map((v) => <tr key={v}><td>{v} ml</td><td>{count[v]}+</td></tr>)}</tbody>
    </table>
  );
}

function Text({ parts }: { parts: Inline[] }) {
  return <>{parts.map((x, i) => "link" in x ? (x.href.startsWith("/") ? <Link key={i} href={x.href}>{x.link}</Link> : <a key={i} href={x.href} target="_blank" rel="noopener noreferrer">{x.link}</a>)
    : <Fragment key={i}>{"token" in x ? money(x.token === "delivery-dhaka" ? DELIVERY_CHARGE.insideDhaka : DELIVERY_CHARGE.outsideDhaka) : x.text}</Fragment>)}</>;
}

/** A post's text, drawn from the admin's plain-text format (never raw HTML, so typed text can't inject anything). */
export function PostBody({ text }: { text: string }): ReactNode {
  return parseBlog(text).map((b, i) =>
    "h2" in b ? <h2 key={i}>{b.h2}</h2>
    : "p" in b ? <p key={i}><Text parts={b.p} /></p>
    : "ul" in b ? <ul key={i}>{b.ul.map((li, j) => <li key={j}><Text parts={li} /></li>)}</ul>
    : "ol" in b ? <ol key={i}>{b.ol.map((li, j) => <li key={j}><Text parts={li} /></li>)}</ol>
    : "cta" in b ? <Cta key={i} text={b.cta.text} label={b.cta.label} href={b.cta.href} />
    : <SpraysTable key={i} />);
}

/** Cover photo id per post slug (uploaded in Admin → Content → Blog photos). Posts without one are left out. */
export async function blogCovers(): Promise<Record<string, number>> {
  const rows = await db.productImage.findMany({ where: { itemId: { startsWith: "blog-" } }, select: { id: true, itemId: true }, orderBy: [{ sort: "asc" }, { id: "asc" }] }).catch(() => []);
  const out: Record<string, number> = {};
  for (const r of rows) out[r.itemId!.slice(5)] ??= r.id;
  return out;
}
