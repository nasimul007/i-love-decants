import { z } from "zod";
import { db } from "@/lib/db";
import { audit, hashPassword, requireOwner, startStaffSession, verifyPassword } from "@/lib/server/auth";
import { body, HttpError, ok, rateLimit, route } from "@/lib/server/http";

const schema = z.object({
  current: z.string().max(200),
  password: z.string().min(8, "Password must be at least 8 characters.").max(200),
});

/** The owner changes their own password. Every session ends, then this browser gets a new one. */
export const POST = route(async (req) => {
  const s = await requireOwner();
  const { current, password } = await body(req, schema);
  rateLimit(`owner-password:${s.id}`, 5);
  if (!(await verifyPassword(current, s.passwordHash))) throw new HttpError(400, "Your current password is not right.");
  await db.$transaction([
    db.staffUser.update({ where: { id: s.id }, data: { passwordHash: await hashPassword(password) } }),
    db.session.deleteMany({ where: { staffId: s.id } }),
  ]);
  await startStaffSession(s.id);
  await audit("owner", s.username, "changed own password");
  return ok({ ok: true });
});
