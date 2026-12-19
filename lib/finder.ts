import type { Product } from "@/types";
import { priceFrom } from "@/lib/volumes";

/** "Find Your Scent" answers. Empty / "any" = no preference. Every answer maps onto a field the admin already fills in. */
export interface Answers {
  audience: "" | "Women" | "Men";
  families: string[];
  loves: string[];
  avoids: string[];
  weather: "" | "hot" | "cool";
  lasting: "" | "short" | "day" | "long";
  like: number | null;
  budget: number; // max price of the smallest decant; 0 = any
}
export const NO_ANSWERS: Answers = { audience: "", families: [], loves: [], avoids: [], weather: "", lasting: "", like: null, budget: 0 };

const low = (s: string) => s.trim().toLowerCase();
/** Every note of a perfume: its key notes plus the top/heart/base lines, split on commas. */
export const notesOf = (p: Product): string[] =>
  [...new Set([...(p.keyNotes ?? []), ...[p.top, p.heart, p.base].flatMap((l) => (l ?? "").split(","))].map(low).filter(Boolean))];
const has = (p: Product, note: string) => notesOf(p).some((n) => n.includes(low(note)));

/** The notes worth offering: the admin's key notes first, then the most common ones in the catalogue. */
export function commonNotes(products: Product[], max = 16): string[] {
  const count = new Map<string, number>();
  for (const p of products) {
    for (const n of notesOf(p)) count.set(n, (count.get(n) ?? 0) + 1);
    for (const n of p.keyNotes ?? []) count.set(low(n), (count.get(low(n)) ?? 0) + 1000); // a key note outranks any pyramid note
  }
  return [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, max).map(([n]) => n);
}

// Family names are admin-managed, so weather matches on words in the name.
const HOT = /fresh|citrus|aqua|marine|green|fruit|floral/i;
const COOL = /amber|wood|oud|spic|gourmand|vanilla|leather|oriental/i;
/** Lower bound of a wear-time range ("8–10" → 8, "12+" → 12, "Under 2" → 0); null when not set. */
const hours = (l?: string) => (!l ? null : /^under/i.test(l) ? 0 : parseInt(l, 10));

export interface Pick { product: Product; score: number; reasons: string[] }

/** Scores every perfume. Hard limits (who it is for, notes to avoid, budget) remove a perfume; the rest add points. */
export function findScents(products: Product[], a: Answers): { picks: Pick[]; exact: boolean } {
  const liked = products.find((p) => p.id === a.like);
  const fits = (p: Product) =>
    p.id !== a.like &&
    !(a.audience && p.audience && p.audience !== "Unisex" && p.audience !== a.audience) &&
    !a.avoids.some((n) => has(p, n)) &&
    !(a.budget && priceFrom(p) > a.budget);
  const score = (p: Product): Pick => {
    let score = 0; const reasons: string[] = [];
    if (a.families.some((f) => low(f) === low(p.family))) { score += 3; reasons.push(p.family); }
    for (const n of a.loves) if (has(p, n)) { score += 2; reasons.push(n); }
    if (a.weather && (a.weather === "hot" ? HOT : COOL).test(p.family)) { score += 1; reasons.push(a.weather === "hot" ? "Hot days" : "Cool days"); }
    const h = hours(p.lasting);
    if (a.lasting && h !== null && (a.lasting === "short" ? h < 6 : a.lasting === "day" ? h >= 6 && h < 10 : h >= 10)) { score += 1; reasons.push(`${p.lasting} h`); }
    if (liked) {
      if (low(liked.family) === low(p.family)) score += 3;
      const shared = notesOf(p).filter((n) => notesOf(liked).includes(n)).length;
      score += shared;
      if (low(liked.family) === low(p.family) || shared) reasons.push(`Like ${liked.name}`);
    }
    return { product: p, score, reasons };
  };
  const rank = (list: Product[]) => list.map(score).sort((x, y) => y.score - x.score || Number(!!y.product.featured) - Number(!!x.product.featured) || priceFrom(x.product) - priceFrom(y.product));
  const ok = products.filter(fits);
  // Nothing passes the hard limits: show the closest perfumes instead of an empty page, and say so.
  return ok.length ? { picks: rank(ok), exact: true } : { picks: rank(products.filter((p) => p.id !== a.like)), exact: false };
}
