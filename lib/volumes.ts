import type { Product } from "@/types";

/** Pure helpers for showing whatever volumes a perfume is currently offered in. */

/** Volumes this perfume is offered in (only those with a price), ascending. */
export const volumesOf = (p: Product): number[] =>
  Object.keys(p.prices).map(Number).filter((v) => Number.isFinite(p.prices[v])).sort((a, b) => a - b);

/** Lowest price across offered volumes and the Full bottle (used for "From ৳…", filters and sorting). */
export const priceFrom = (p: Product): number => {
  const all = [...volumesOf(p).map((v) => p.prices[v]), ...(p.fullBottle ? [p.fullBottle.price] : [])];
  return all.length ? Math.min(...all) : 0;
};

/** Regular "From" price while a sale is on (undefined when nothing is on sale). */
export const regularFrom = (p: Product): number | undefined => {
  if (!p.wasPrices) return undefined;
  const regular = Math.min(...volumesOf(p).map((v) => p.wasPrices![v] ?? p.prices[v]));
  return regular > priceFrom(p) ? regular : undefined;
};

/** Biggest % saving across the perfume's sizes, for the sale badge (0 = no sale). */
export const saleOff = (p: Product): number =>
  Math.max(0, ...Object.entries(p.wasPrices ?? {}).map(([v, was]) => Math.round(((was - p.prices[Number(v)]) / was) * 100)));

/** Everything a shopper might search for; shared by the header search and the shop page so their results agree. */
export const searchText = (p: Product): string =>
  [p.name, p.brand, p.family, p.notes, p.description, p.top, p.heart, p.base, ...(p.keyNotes ?? [])].join(" ").toLowerCase();

/** True if the perfume can be bought in at least one size. */
export const hasAnySize = (p: Product): boolean => volumesOf(p).length > 0 || !!p.fullBottle;

/** Card label, e.g. "3, 6, 9, 15 & 50 ml · Full bottle". */
export const sizesLabel = (p: Product): string => {
  const ml = formatVolumes(volumesOf(p));
  return p.fullBottle ? (ml ? `${ml} · Full bottle` : "Full bottle") : ml;
};

/** "3, 6, 9, 15 & 50 ml" */
export function formatVolumes(vs: readonly number[]): string {
  if (!vs.length) return "";
  if (vs.length === 1) return `${vs[0]} ml`;
  return `${vs.slice(0, -1).join(", ")} & ${vs[vs.length - 1]} ml`;
}

/** "3 ml to 50 ml" */
export const formatRange = (vs: readonly number[]): string =>
  !vs.length ? "" : vs.length === 1 ? `${vs[0]} ml` : `${vs[0]} ml to ${vs[vs.length - 1]} ml`;

/** A perfume's own page, e.g. /products/quiet-bloom-3. The id at the end finds it, so a rename never breaks old links. */
export const productPath = (p: { id: number; name: string }): string =>
  `/products/${p.name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "perfume"}-${p.id}`;

/** The perfume id at the end of a product page address ("quiet-bloom-3" → 3), or NaN. */
export const productIdFrom = (slug: string): number => Number(/-(\d+)$/.exec(slug)?.[1]);
