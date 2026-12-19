import { z } from "zod";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/server/auth";
import { body, HttpError, ok, route } from "@/lib/server/http";
import { LEGAL, fromText } from "@/lib/legal";

type Ctx = { params: Promise<{ key: string }> };
const page = async (params: Ctx["params"]) => { const { key } = await params; if (!(key in LEGAL)) throw new HttpError(404, "Page not found."); return key; };

const schema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(120, "Keep the title under 120 characters."),
  lead: z.string().trim().max(300, "Keep the intro under 300 characters."),
  body: z.string().trim().min(1, "The page needs some text.").max(20000, "The text is too long (max 20,000 characters).")
    .refine((t) => fromText(t).some(([, ps]) => ps.length), "Add at least one paragraph."),
});

/** Staff: save an edited version of the page (shown exactly as typed, in English and Bangla). */
export const PATCH = route(async (req, { params }: Ctx) => {
  await requireStaff("content");
  const key = await page(params);
  const data = await body(req, schema);
  await db.sitePage.upsert({ where: { key }, create: { key, ...data }, update: data });
  return ok({ key });
});

/** Staff: go back to the built-in text. */
export const DELETE = route(async (_req, { params }: Ctx) => {
  await requireStaff("content");
  const key = await page(params);
  await db.sitePage.deleteMany({ where: { key } });
  return ok({ key });
});
