"use client";

import Link from "next/link";
import type { Product } from "@/types/store";

export default function ProductCard({ product }: { product: Product }) {
  const price = product.sale_price || product.price;
  return (
    <Link href={`/product/${product.id}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#B8AA96]">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.045]" />
        ) : (
          <div className="grid h-full place-items-center text-xs font-bold uppercase tracking-widest text-[#68735A]">Image coming soon</div>
        )}
        {product.is_sale && <span className="absolute left-3 top-3 bg-[#B08D57] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#F2EFE7]">Sale</span>}
        {product.is_new && <span className="absolute right-3 top-3 bg-[#F2EFE7] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] shadow-sm">New</span>}
        {product.status === "out_of_stock" ? (
          <span className="absolute bottom-3 left-3 right-3 bg-[#151614]/90 px-3 py-2 text-center text-[9px] font-bold uppercase tracking-[0.14em] text-[#F2EFE7]">Currently unavailable</span>
        ) : (
          <span className="absolute bottom-3 left-3 right-3 translate-y-4 bg-[#F2EFE7] px-4 py-3 text-center text-[10px] font-bold uppercase tracking-[0.14em] opacity-0 shadow-xl transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">View details</span>
        )}
      </div>
      <div className="pt-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#68735A]">{product.category}</p>
        <h3 className="mt-1 text-sm font-bold">{product.name}</h3>
        <p className="mt-1 text-sm font-semibold">
          GH₵ {price.toLocaleString("en-GH")}
          {product.sale_price && <span className="ml-2 text-xs text-[#68735A] line-through">GH₵ {product.price.toLocaleString("en-GH")}</span>}
        </p>
      </div>
    </Link>
  );
}
