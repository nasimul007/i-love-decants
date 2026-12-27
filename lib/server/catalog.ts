import "server-only";
import { OIL_ML } from "@/lib/config";
import { db } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import { saleKeys, salePrice } from "@/lib/sales";

type Tx = Prisma.TransactionClient | typeof db;

/**
 * Storefront catalogue, honouring admin settings:
 *  - only volumes marked on-sale, and only variants that are active
 *  - Full bottle option while it is ON and priced (per-perfume override via isFull variant)
 *  - a regular section equal to the Full bottle ml is hidden while Full bottle is live
 *  - inventory items that are disabled / hidden / removed are dropped
 */
/** The Full bottle option is retired (the store only sells decants/oils/gift sets): it is never offered, whatever the DB says. */
function fullBottleOffered(_fb: unknown): boolean {
  return false;
}

/** Photo ids of every oil / gift set, main photo first. */
export async function itemImages(tx: Tx = db): Promise<Record<string, number[]>> {
  const rows = await tx.productImage.findMany({ where: { itemId: { not: null } }, select: { id: true, itemId: true }, orderBy: [{ sort: "asc" }, { id: "asc" }] });
  const out: Record<string, number[]> = {};
  for (const r of rows) (out[r.itemId!] ??= []).push(r.id);
  return out;
}

export async function loadCatalog(tx: Tx = db, opts: { all?: boolean } = {}) {
  const [products, oils, gifts, volumes, fb, categories, liveSales] = await Promise.all([
    tx.product.findMany({ include: { variants: true, inventory: true, images: { select: { id: true }, orderBy: [{ sort: "asc" }, { id: "asc" }] } }, orderBy: { id: "asc" } }),
    tx.oil.findMany({ include: { inventory: true }, orderBy: { id: "asc" } }),
    tx.giftSet.findMany({ include: { inventory: true }, orderBy: { id: "asc" } }),
    tx.volumeSetting.findMany({ where: { onSale: true }, orderBy: { volumeMl: "asc" } }),
    tx.fullBottleSetting.findUnique({ where: { id: 1 } }),
    tx.category.findMany({ orderBy: [{ sort: "asc" }, { name: "asc" }] }),
    tx.sale.findMany({ where: { active: true, OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }] } }),
  ]);
  const itemPhotos = await itemImages(tx);
  // Sales change what customers pay (shop, bag, checkout, orders all price from here). Admin views (all) show regular prices.
  const sales = opts.all ? [] : liveSales;
  /** Applies the best matching sale; `was` keeps the regular price only when it changed. */
  const priced = (price: number, keys: string[]) => {
    const now = salePrice(price, keys, sales);
    return { price: now, was: now < price ? price : undefined };
  };
  const hiddenCategories = new Set(categories.filter((c) => c.hidden).map((c) => c.name.toLowerCase()));
  const live = (i: { enabled: boolean; visible: boolean; removed: boolean } | null) => opts.all || !i || (i.enabled && i.visible && !i.removed);
  const fullLive: boolean = fullBottleOffered(fb);
  const replaced = fullLive && volumes.some((v) => v.volumeMl === fb!.ml) ? fb!.ml : null;
  const onSale = new Set(volumes.map((v) => v.volumeMl));

  const outProducts = products.filter((p) => live(p.inventory) && (opts.all || !hiddenCategories.has(p.family.toLowerCase()))).map((p) => {
    const prices: Record<number, number> = {};
    const wasPrices: Record<number, number> = {};
    const soldOut: number[] = [];
    const keys = saleKeys.perfume(p.id, p.family);
    for (const v of p.variants) {
      if (v.isFull || !v.active || !onSale.has(v.volumeMl) || v.volumeMl === replaced) continue;
      // Stock is one pool of ml per perfume: a size that no longer fits in what is left is listed as sold out, with no price.
      if (!opts.all && p.inventory && v.volumeMl > p.inventory.stock) { soldOut.push(v.volumeMl); continue; }
      const { price, was } = priced(v.price, keys);
      prices[v.volumeMl] = price;
      if (was !== undefined) wasPrices[v.volumeMl] = was;
    }
    const override = p.variants.find((v) => v.isFull);
    const fullOffer = fullLive && !(override && !override.active)
      ? { ml: fb!.ml, price: override?.price ?? fb!.price!, sprays: fb!.sprays }
      : undefined;
    const { variants: _v, inventory: _i, scentTags, images, ...rest } = p;
    return { ...rest, images: images.map((i) => i.id), scentFamilies: scentTags.length ? scentTags : undefined, prices, soldOut, wasPrices: Object.keys(wasPrices).length ? wasPrices : undefined, fullBottle: fullOffer };
  }).filter((p) => opts.all || Object.keys(p.prices).length > 0 || p.fullBottle); // sold out: nothing left to offer

  return {
    products: outProducts,
    categories: categories.filter((c) => !c.hidden).map((c) => c.name),
    oils: oils.filter((o) => live(o.inventory) && (opts.all || !o.inventory || o.inventory.stock >= OIL_ML)).map(({ inventory: _i, ...o }) => { const { price, was } = priced(o.price, saleKeys.oil(o.id)); return { ...o, price, wasPrice: was, images: itemPhotos[o.id] ?? [] }; }),
    gifts: gifts.filter((g) => live(g.inventory) && (opts.all || !g.inventory || g.inventory.stock >= 1)).map(({ inventory: _i, ...g }) => { const { price, was } = priced(g.price, saleKeys.gift(g.id)); return { ...g, price, wasPrice: was, images: itemPhotos[g.id] ?? [] }; }),
    volumes: volumes.map((v) => v.volumeMl).filter((v) => v !== replaced),
    fullBottle: fullLive ? { ml: fb!.ml, sprays: fb!.sprays } : null,
    sprays: Object.fromEntries(volumes.filter((v) => v.volumeMl !== replaced).map((v) => [v.volumeMl, v.sprays])),
  };
}

export type RequestedLine = { id: string | number; size?: number; full?: boolean; qty: number };
export interface PricedLine {
  itemId: string; lineKey: string; name: string; detail: string;
  sizeMl: number | null; isFull: boolean; unitPrice: number; qty: number;
}

/** Resolves a requested cart line to its authoritative price/name. Returns null if it can't be bought. */
export function priceLine(cat: Awaited<ReturnType<typeof loadCatalog>>, line: RequestedLine): PricedLine | null {
  const id = String(line.id);
  const p = cat.products.find((x) => String(x.id) === id);
  if (p) {
    if (line.full) {
      if (!p.fullBottle) return null;
      return {
        itemId: id, lineKey: `${id}-full`, name: p.name, detail: `Full bottle (${p.fullBottle.ml} ml) · ${p.family}`,
        sizeMl: p.fullBottle.ml, isFull: true, unitPrice: p.fullBottle.price, qty: line.qty,
      };
    }
    const price = line.size !== undefined ? p.prices[line.size] : undefined;
    if (price === undefined) return null;
    return {
      itemId: id, lineKey: `${id}-${line.size}`, name: p.name, detail: `${line.size} ml · ${p.family}`,
      sizeMl: line.size!, isFull: false, unitPrice: price, qty: line.qty,
    };
  }
  const oil = cat.oils.find((x) => x.id === id);
  if (oil) return { itemId: id, lineKey: id, name: oil.name, detail: "6 ml roll-on oil", sizeMl: null, isFull: false, unitPrice: oil.price, qty: line.qty };
  const gift = cat.gifts.find((x) => x.id === id);
  if (gift) return { itemId: id, lineKey: id, name: gift.name, detail: "Ready-to-gift set", sizeMl: null, isFull: false, unitPrice: gift.price, qty: line.qty };
  return null;
}

export function couponDiscount(c: { type: "PERCENT" | "FLAT"; value: number }, subtotal: number) {
  return c.type === "PERCENT" ? Math.round((subtotal * c.value) / 100) : Math.min(c.value, subtotal);
}
