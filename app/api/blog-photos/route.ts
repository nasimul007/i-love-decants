import { blogCovers } from "@/lib/blog";
import { db } from "@/lib/db";
import { ok, route } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** Every blog post (hidden ones too) with its cover photo (if any), for Admin → Content → Blog photos. */
export const GET = route(async () => {
  const [covers, posts] = await Promise.all([blogCovers(), db.blogPost.findMany({ orderBy: [{ published: "desc" }, { slug: "asc" }], select: { slug: true, title: true } })]);
  return ok(posts.map((p) => ({ slug: p.slug, title: p.title, images: covers[p.slug] ? [covers[p.slug]] : [] })));
});
