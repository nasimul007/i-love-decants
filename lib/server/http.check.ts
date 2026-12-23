// Self-check: npx tsx lib/server/http.check.ts
import assert from "node:assert";
import { clientIp, rateLimit } from "./http";

const from = (headers: Record<string, string>) => clientIp(new Request("http://x", { headers }));

delete process.env.VERCEL;
assert.equal(from({ "x-forwarded-for": "6.6.6.6, 1.2.3.4", "cf-connecting-ip": "1.2.3.4" }), "1.2.3.4"); // typed-in address ignored
assert.equal(from({ "x-forwarded-for": "6.6.6.6, 1.2.3.4" }), "1.2.3.4");
assert.equal(from({}), "local");
process.env.VERCEL = "1";
assert.equal(from({ "x-forwarded-for": "1.2.3.4", "cf-connecting-ip": "6.6.6.6" }), "1.2.3.4"); // Cloudflare's header can be faked there

for (let i = 0; i < 5; i++) rateLimit("k", 5);
assert.throws(() => rateLimit("k", 5), /Too many attempts/);
console.log("http ok");
