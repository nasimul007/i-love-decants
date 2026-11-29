import { OIL_ML } from "@/lib/config";

/**
 * How much stock a bag line uses, in the same unit the shop stocks it in:
 * perfume decants share one pool of ml per perfume (size × qty), an oil roll-on uses 6 ml each, gift sets count pieces.
 * Mirrors lib/server/stock.ts (the server checks again when the order is placed).
 */
export function stockUse(line: { id: number | string; size?: number; qty: number }): number {
  const id = String(line.id);
  if (/^\d+$/.test(id)) return (line.size ?? 0) * line.qty;
  if (id.startsWith("oil-")) return OIL_ML * line.qty;
  return line.qty;
}

/** A perfume size can be bought while it fits in the ml left (untracked stock always fits). */
export const sizeInStock = (p: { stock?: number }, ml: number): boolean => p.stock === undefined || ml <= p.stock;
/** Nothing of this perfume can be bought: no size fits in what is left. */
export const perfumeSoldOut = (p: { stock?: number; prices: Record<number, number> }): boolean =>
  p.stock !== undefined && !Object.keys(p.prices).some((ml) => Number(ml) <= p.stock!);
export const oilSoldOut = (o: { stock?: number }): boolean => o.stock !== undefined && o.stock < OIL_ML;
export const giftSoldOut = (g: { stock?: number }): boolean => g.stock !== undefined && g.stock < 1;
