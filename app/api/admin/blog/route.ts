import { z } from "zod";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/server/auth";
import { body, HttpError, ok, route } from "@/lib/server/http";
import { postFields } from "@/lib/blogText";

export const dynamic = "force-dynamic";

/** Staff: every post, hidden ones too, newest first. */
export const GET = route(async () => {
  await requireStaff("content");
  return ok(await db.blogPost.findMany({ orderBy: [{ published: "desc" }, { slug: "asc" }] }));
});

/** Staff: a new post. The address (slug) is fixed once created, so links and the cover photo never break. */
export const POST = route(async (req) => {
  await requireStaff("content");
  const data = await body(req, postFields.extend({
    slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "The address may only use a-z, 0-9 and single dashes.").max(80, "Keep the address under 80 characters."),
  }));
  if (await db.blogPost.findUnique({ where: { slug: data.slug }, select: { slug: true } })) throw new HttpError(409, "A post with this address already exists.");
  return ok(await db.blogPost.create({ data }), 201);
});
