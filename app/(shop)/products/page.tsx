import { Suspense } from "react";
import { permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { PageHero, RouteView } from "@/components/ui/PageHero";
import { ProductsView } from "@/components/products/ProductsView";
import { loadCatalog } from "@/lib/server/catalog";
import { productPath } from "@/lib/volumes";
import { JsonLd } from "@/components/ui/JsonLd";
import { SITE_URL } from "@/lib/config";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Shop perfume decants, oils & gift sets — I Love Decants"), description: t("Browse authentic perfume decants from 3 ml, alcohol-free perfume oils and gift sets. Filter by brand, scent family, strength and size. Cash on delivery in Bangladesh.") };
}
export const dynamic = "force-dynamic";

/** Google wants product details on each product's own page; a list page only points to them (in the first HTML). */
async function ProductsJsonLd() {
  const { products } = await loadCatalog().catch(() => ({ products: [] }));
  return <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: SITE_URL + productPath(p) })) }} />;
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  // Old pop-up links (/products?product=3, shared before product pages existed) go to that perfume's page.
  const old = (await searchParams).product;
  if (old) {
    const p = (await loadCatalog().catch(() => ({ products: [] }))).products.find((x) => String(x.id) === old);
    if (p) permanentRedirect(productPath(p));
  }
  const t = await getT();
  return (
    <RouteView>
      <ProductsJsonLd />
      <PageHero
        eyebrow={t("The scent shelf")}
        title={t("Everything in one place.")}
        lead={t("Perfume decants, perfume oils, and curated gift sets. Browse them all, filter by scent or size, and pick exactly what fits you.")}
        noteTitle={t("Start with 3 ml.")}
        note={t("Wear it across several days, in your own space, before deciding whether you want more.")}
        orb="rgba(226,233,225,.72)"
        compact
      />
      <section className="section">
        <Suspense fallback={<div className="container"><p className="catalog-count">{t("Loading the scent shelf…")}</p></div>}>
          <ProductsView />
        </Suspense>
      </section>
    </RouteView>
  );
}
