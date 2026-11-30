"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import type { Product } from "@/types";
import { money } from "@/lib/format";
import { priceFrom, productPath, regularFrom, saleOff, sizesLabel } from "@/lib/volumes";
import { perfumeSoldOut } from "@/lib/stockUse";
import { ProductBottle } from "./BottleVisual";
import { RatingMini } from "@/components/reviews/RatingMini";
import { useT } from "@/components/providers/PrefsProvider";
import type { T } from "@/lib/i18n";

export function ScentFamily({ product }: { product: Product }) {
  const t = useT();
  const families = [product.family.trim()].filter(Boolean);
  if (!families.length) return null;
  return (
    <p className="product-family">
      <span className="product-family-label">{t("Scent family:")}</span>
      {families.map((f, i) => (
        <span key={f} style={{ display: "contents" }}>
          {i > 0 && <span className="product-family-separator" aria-hidden="true">|</span>}
          <span>{t(f)}</span>
        </span>
      ))}
    </p>
  );
}

/** The perfume parameters that are set, as [label, value] in the visitor's language; empty ones are skipped, never guessed. */
export const factsOf = (p: Product, t: T): [string, string][] =>
  ([["Strength", p.strength && t(p.strength)], ["For", p.audience && t(p.audience)], ["Lasting", p.lasting && t("{n} hrs", { n: t(p.lasting) })]] as [string, string | undefined][])
    .filter((f): f is [string, string] => !!f[1]).map(([k, v]) => [t(k), v]);

export function ProductCard({ product }: { product: Product }) {
  const t = useT();
  const href = productPath(product); // every part of the card opens the perfume's own page (shareable; Back returns here)
  const soldOut = perfumeSoldOut(product);
  return (
    <article className={`product-card${soldOut ? " is-sold-out" : ""}`} style={{ "--card-pale": product.pale } as CSSProperties}>
      <Link className="product-card-visual" href={href} draggable={false} data-cursor-grab aria-label={t("View {name}", { name: product.name })}>
        {product.badge && <span className="product-badge">{product.badge}</span>}
        {saleOff(product) > 0 && <span className="sale-badge">−{saleOff(product)}%</span>}
        <ProductBottle product={product} />
        {soldOut && <span className="stock-out-badge">{t("Out of stock")}</span>}
      </Link>
      <div className="product-card-body">
        <Link className="product-name-button" href={href} draggable={false}>
          {product.brand && <span className="product-brand">{product.brand}</span>}
          <h3 className="product-name">{product.name}</h3>
        </Link>
        <ScentFamily product={product} />
        <RatingMini id={product.id} />
        {factsOf(product, t).length > 0 && <p className="product-facts">{factsOf(product, t).map(([k, v]) => <span key={k}>{k === t("Lasting") ? `${k} ${v}` : v}</span>)}</p>}
        <p className="product-notes">{product.notes}</p>
        <div className="card-price-row">
          <span className="product-price"><span className="product-price-prefix">{t("From")} </span>{regularFrom(product) !== undefined && <s className="was-price">{money(regularFrom(product)!)}</s>}{money(priceFrom(product))}</span>
          <span className="size-range">{sizesLabel(product).replace(" & ", t(" & ")).replace("Full bottle", t("Full bottle"))}</span>
        </div>
        <div className="card-purchase-row">
          {soldOut
            ? <Link className="btn btn-secondary btn-small" href={href} aria-label={t("{name} is out of stock. View details", { name: product.name })}>{t("Out of stock")}</Link>
            : <Link className="btn btn-primary btn-small" href={href} aria-label={t("Choose a size of {name}", { name: product.name })}>{t("Choose size")}</Link>}
        </div>
      </div>
    </article>
  );
}
