import { db } from "@/lib/db";
import { requireStaff } from "@/lib/server/auth";
import { ok, route } from "@/lib/server/http";
import { LEGAL, toText, type LegalKey } from "@/lib/legal";

export const dynamic = "force-dynamic";

/** Staff: the Privacy Policy and Terms pages as they show now: the edited version if saved, else the built-in text. */
export const GET = route(async () => {
  await requireStaff("content");
  const rows = await db.sitePage.findMany();
  return ok((Object.keys(LEGAL) as LegalKey[]).map((key) => {
    const row = rows.find((r) => r.key === key); const d = LEGAL[key];
    return { key, label: d.label, path: `/${key}`, edited: row ? row.updatedAt : null, title: row?.title ?? d.title, lead: row?.lead ?? d.lead, body: row?.body ?? toText(d.sections) };
  }));
});
