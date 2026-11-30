import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { RouteView, SectionHeading } from "@/components/ui/PageHero";
import { ProductDetails } from "@/components/products/ProductDetails";
import { ProductCard } from "@/components/ui/ProductCard";
import { JsonLd, breadcrumbs } from "@/components/ui/JsonLd";
import { loadCatalog } from "@/lib/server/catalog";
import { sizeInStock } from "@/lib/stockUse";
import { productRatings } from "@/lib/server/reviews";
import { SITE_URL } from "@/lib/config";
import { money } from "@/lib/format";
import { formatRange, priceFrom, productIdFrom, productPath, volumesOf } from "@/lib/volumes";
import { getT } from "@/lib/i18n/server";
import type { Product } from "@/types";

export const dynamic = "force-dynamic"; // prices and stock change in the admin

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ size?: string }> };

async function load(slug: string) {
  const all = (await loadCatalog()).products as unknown as Product[]; // the same data /api/products sends
  return { product: all.find((p) => p.id === productIdFrom(slug)), all };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product } = await load((await params).slug);
  if (!product) return {};
  const t = await getT();
  const path = productPath(product);
  const title = t("{name} Perfume Decant, {sizes} | Price in BD | I Love Decants", { name: product.name, sizes: formatRange(volumesOf(product)) });
  const description = t("{name} perfume decant from {price}, with cash on delivery across Bangladesh. {text}", { name: product.name, price: money(priceFrom(product)), text: product.description || product.notes }).slice(0, 160);
  return { title, description, alternates: { canonical: path }, openGraph: { type: "website", siteName: "I Love Decants", url: path, title, description } };
}

/** One perfume on its own page (every product click lands here), with more perfumes from the same scent family below. */
export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug }, { size }] = await Promise.all([params, searchParams]);
  const { product, all } = await load(slug);
  if (!product) notFound();
  if (`/products/${slug}` !== productPath(product)) permanentRedirect(productPath(product)); // renamed perfume: old links land on the new address
  const [t, ratings] = await Promise.all([getT(), productRatings().catch(() => ({} as Awaited<ReturnType<typeof productRatings>>))]);

  const url = SITE_URL + productPath(product);
  const family = product.family.trim().toLowerCase();
  const picks = all.filter((p) => p.id !== product.id && p.family.trim().toLowerCase() === family).slice(0, 4);
  const rating = ratings[String(product.id)];
  const images = (product.images ?? []).map((id) => `${SITE_URL}/api/images/${id}`);
  // Google's pattern for one product sold in several sizes on one page: a ProductGroup with a variant (and price) per size.
  const ld = {
    "@context": "https://schema.org", "@type": "ProductGroup", name: product.name, url, productGroupID: `ILD-${product.id}`,
    ...(product.description ? { description: product.description } : {}),
    ...(images.length ? { image: images } : {}),
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    category: product.family,
    ...(rating ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.average, reviewCount: rating.count, bestRating: 5, worstRating: 1 } } : {}),
    variesBy: ["https://schema.org/size"],
    hasVariant: volumesOf(product).map((ml) => ({
      "@type": "Product", sku: `ILD-${product.id}-${ml}`, name: `${product.name} ${ml} ml decant`, size: `${ml} ml`,
      ...(images.length ? { image: images[0] } : {}),
      offers: {
        "@type": "Offer", url: `${url}?size=${ml}`, price: product.prices[ml], priceCurrency: "BDT",
        availability: sizeInStock(product, ml) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", itemCondition: "https://schema.org/NewCondition",
        // Same as the Delivery & Returns page: decants are filled to order and can't be returned.
        hasMerchantReturnPolicy: { "@type": "MerchantReturnPolicy", applicableCountry: "BD", returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted" },
      },
    })),
  };

  return (
    <RouteView>
      <JsonLd data={ld} />
      <JsonLd data={breadcrumbs(SITE_URL, [["Home", "/"], ["Products", "/products"], [product.name, productPath(product)]])} />
      <section className="section product-page-section">
        <div className="container">
          <nav className="breadcrumb" aria-label={t("Breadcrumb")}>
            <Link href="/products">{t("Products")}</Link><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span>
          </nav>
          <article className="product-modal product-page" aria-labelledby="productTitle" style={{ ["--modal-pale" as string]: product.pale } as CSSProperties}>
            <ProductDetails product={product} initialSize={Number(size) || undefined} />
          </article>
        </div>
      </section>
      {picks.length > 0 && (
        <section className="section" aria-labelledby="picksTitle">
          <div className="container">
            <SectionHeading eyebrow={t("Same scent family")} title={t("More {family} perfumes", { family: t(product.family) })} id="picksTitle" />
            <div className="product-grid">{picks.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          </div>
        </section>
      )}
    </RouteView>
  );
}
