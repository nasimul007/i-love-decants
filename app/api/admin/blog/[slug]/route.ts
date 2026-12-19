import { z } from "zod";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/server/auth";
import { body, HttpError, ok, route } from "@/lib/server/http";
import { postFields } from "@/lib/blogText";

type Ctx = { params: Promise<{ slug: string }> };
const existing = async (params: Ctx["params"]) => {
  const { slug } = await params;
  if (!(await db.blogPost.findUnique({ where: { slug }, select: { slug: true } }))) throw new HttpError(404, "Post not found.");
  return slug;
};

/** Staff: edit a post's text, or hide / show it (`visible`). */
export const PATCH = route(async (req, { params }: Ctx) => {
  await requireStaff("content");
  const slug = await existing(params);
  const data = await body(req, postFields.partial().extend({ visible: z.boolean().optional() }));
  return ok(await db.blogPost.update({ where: { slug }, data }));
});

/** Staff: delete a post and its cover photo. */
export const DELETE = route(async (_req, { params }: Ctx) => {
  await requireStaff("content");
  const slug = await existing(params);
  await db.$transaction([db.productImage.deleteMany({ where: { itemId: `blog-${slug}` } }), db.blogPost.delete({ where: { slug } })]);
  return ok({ slug });
});
