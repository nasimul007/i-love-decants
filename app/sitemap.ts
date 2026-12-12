import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { isoDay, listPosts } from "@/lib/blog";
import { loadCatalog } from "@/lib/server/catalog";
import { productPath } from "@/lib/volumes";

const PAGES = ["", "/products", "/find-your-scent", "/custom", "/how-decants-work", "/how-we-work", "/delivery-returns", "/reviews", "/faq", "/contact", "/blog", "/privacy", "/terms"];

export const dynamic = "force-dynamic"; // product pages come and go with the admin's catalogue

/** Every page Google should index: the shop pages, each perfume's page and each blog question. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ products }, posts] = await Promise.all([loadCatalog().catch(() => ({ products: [] })), listPosts()]); // database down: still list the fixed pages
  return [
    ...PAGES.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p ? 0.7 : 1 })),
    ...products.map((p) => ({ url: SITE_URL + productPath(p), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: isoDay(p.updatedAt), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
