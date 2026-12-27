"use client";

import { useT } from "@/components/providers/PrefsProvider";
import { ProductCard } from "@/components/ui/ProductCard";
import { useCatalog } from "@/hooks/useServices";

/** The perfumes switched on in Admin → Home page & content (the page leaves the section out when there are none). */
export function FeaturedRail() {
  const { products } = useCatalog();
  const t = useT();
  return (
    <div className="product-rail" aria-label={t("Featured perfumes")}>
      {products.filter((p) => p.featured).slice(0, 6).map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
