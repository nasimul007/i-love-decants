"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { CloseIcon } from "@/components/ui/Icons";
import { useUI } from "@/components/providers/UIProvider";
import { useCatalog } from "@/hooks/useServices";
import type { Product } from "@/types";
import { useT } from "@/components/providers/PrefsProvider";
import { ProductDetails } from "@/components/products/ProductDetails";

export function ProductModal() {
  const { productId, closeProduct, openCart } = useUI();
  const { products } = useCatalog();
  const tr = useT();
  const lastProduct = useRef<Product | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const found = productId !== null ? products.find((p) => p.id === productId) ?? null : null;
  if (found) lastProduct.current = found;
  const product = found ?? lastProduct.current;
  const open = !!found;
  // Counts openings, so each opening starts at the smallest size (as before) without resetting during the close fade.
  const opens = useRef(0);
  const wasOpen = useRef(false);
  if (open && !wasOpen.current) opens.current++;
  wasOpen.current = open;

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => closeBtn.current?.focus(), 80);
    return () => clearTimeout(t);
  }, [open, productId]);

  return (
    <div className={`modal-backdrop${open ? " is-open" : ""}`} role="presentation" onClick={(e) => { if (e.target === e.currentTarget) closeProduct(); }}>
      <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle" style={{ ["--modal-pale" as string]: product?.pale } as CSSProperties}>
        {product && (
          <>
            <button ref={closeBtn} className="icon-btn modal-close" type="button" aria-label={tr("Close product details")} onClick={closeProduct}><CloseIcon /></button>
            <ProductDetails key={`${product.id}-${opens.current}`} product={product} onAdded={() => { closeProduct(); setTimeout(openCart, 140); }} />
          </>
        )}
      </section>
    </div>
  );
}
