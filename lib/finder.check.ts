// Self-check for the Find Your Scent matching. Run: npx tsx lib/finder.check.ts
import assert from "node:assert/strict";
import { PRODUCTS } from "./data/catalog";
import { NO_ANSWERS, commonNotes, findScents, notesOf } from "./finder";
import type { Product } from "@/types";

const P = PRODUCTS as Product[];
const names = (r: ReturnType<typeof findScents>) => r.picks.map((x) => x.product.name);

assert.ok(notesOf(P[0]).includes("bergamot") && notesOf(P[0]).includes("rice musk"));
assert.ok(commonNotes(P).length > 5);
assert.equal(findScents(P, NO_ANSWERS).picks.length, P.length);                       // no answers: everything, nothing removed

const fresh = findScents(P, { ...NO_ANSWERS, families: ["Fresh"] });
assert.ok(fresh.picks.slice(0, 3).every((x) => x.product.family === "Fresh"));         // chosen family first

const noVanilla = findScents(P, { ...NO_ANSWERS, avoids: ["vanilla"] });
assert.ok(!names(noVanilla).some((n) => n === "Vanilla Veil" || n === "Amber Light"));  // avoided note removed

const cheap = findScents(P, { ...NO_ANSWERS, budget: 250 });
assert.ok(cheap.exact && cheap.picks.every((x) => Math.min(...Object.values(x.product.prices)) <= 250));

const none = findScents(P, { ...NO_ANSWERS, budget: 1 });
assert.ok(!none.exact && none.picks.length === P.length);                              // nothing fits: closest shown, flagged

const like = findScents(P, { ...NO_ANSWERS, like: 3 });                               // Linen Sky (Fresh)
assert.ok(!names(like).includes("Linen Sky") && like.picks[0].product.family === "Fresh");

const men = findScents([{ ...P[0], audience: "Women" }, { ...P[1], audience: "Men" }, { ...P[2], audience: "Unisex" }, P[3]], { ...NO_ANSWERS, audience: "Men" });
assert.deepEqual(names(men).sort(), [P[1].name, P[2].name, P[3].name].sort());          // women-only removed; unisex and unset stay

const long = findScents([{ ...P[0], lasting: "12+" }, { ...P[1], lasting: "2–4" }], { ...NO_ANSWERS, lasting: "long" });
assert.equal(long.picks[0].product.lasting, "12+");
assert.equal(commonNotes([{ ...P[0], keyNotes: ["oud"] }, ...P.slice(1)])[0], "oud");
console.log("finder ok");
