import { ImageResponse } from "next/og";
import { loadCatalog } from "@/lib/server/catalog";
import { priceFrom, productIdFrom } from "@/lib/volumes";
import type { Product } from "@/types";

/** The share picture for one perfume: its name, family and starting price, in its own colours. */
export const alt = "Perfume decant at I Love Decants";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ProductImage({ params }: { params: Promise<{ slug: string }> }) {
  const id = productIdFrom((await params).slug);
  const p = ((await loadCatalog().catch(() => ({ products: [] }))).products as unknown as Product[]).find((x) => x.id === id);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: `linear-gradient(145deg, ${p?.pale ?? "#ead2d4"}, #fbf8f3)`, color: "#352e30" }}>
      {p?.brand && <div style={{ fontSize: 34, color: "#746b6d", letterSpacing: 3 }}>{p.brand.toUpperCase()}</div>}
      <div style={{ fontSize: 88, fontWeight: 700, marginTop: 8 }}>{p?.name ?? "Perfume decants"}</div>
      {p && <div style={{ fontSize: 40, color: "#9f5f73", marginTop: 20 }}>{`${p.family} perfume decant · from BDT ${priceFrom(p)}`}</div>}
      <div style={{ fontSize: 32, color: "#746b6d", marginTop: 60 }}>I Love Decants · Cash on delivery across Bangladesh</div>
    </div>,
    size,
  );
}
