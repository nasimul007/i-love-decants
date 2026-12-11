import { blogCovers, POSTS } from "@/lib/blog";
import { ok, route } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** Every blog post with its cover photo (if any), for Admin → Content → Blog photos. */
export const GET = route(async () => {
  const covers = await blogCovers();
  return ok(POSTS.map((p) => ({ slug: p.slug, title: p.title, images: covers[p.slug] ? [covers[p.slug]] : [] })));
});
