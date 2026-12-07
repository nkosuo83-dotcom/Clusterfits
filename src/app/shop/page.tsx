"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/types/store";

function ShopContent() {
  const params = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(params.get("category") || "All");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    fetch("/api/products").then((response) => response.json()).then(setProducts).catch(() => setProducts([]));
  }, []);

  let filtered = products.filter((product) =>
    (category === "All" || product.category === category) &&
    product.name.toLowerCase().includes(search.toLowerCase()),
  );
  if (params.get("filter") === "new") filtered = filtered.filter((product) => product.is_new);
  filtered = [...filtered].sort((a, b) => sort === "low" ? (a.sale_price || a.price) - (b.sale_price || b.price) : sort === "high" ? (b.sale_price || b.price) - (a.sale_price || a.price) : 0);

  return (
    <main className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-10 lg:px-10 lg:py-14">
      <div className="mb-10 flex flex-col gap-6 border-b border-[#B8AA96] pb-8 md:flex-row md:items-end md:justify-between">
        <div><p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#B08D57]">CLUSTER FITS / Collection</p><h1 className="mt-2 text-4xl font-black uppercase lg:text-6xl">Shop all</h1></div>
        <div className="flex flex-wrap gap-3">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" className="h-11 border border-[#B8AA96] px-4 text-sm outline-none focus:border-[#151614]" />
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 border border-[#B8AA96] bg-[#F2EFE7] px-3 text-sm"><option>All</option><option>Men</option><option>Women</option><option>Streetwear</option><option>Shoes</option><option>Accessories</option></select>
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="h-11 border border-[#B8AA96] bg-[#F2EFE7] px-3 text-sm"><option value="newest">Newest</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option></select>
        </div>
      </div>
      {filtered.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">{filtered.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      ) : (
        <div className="grid min-h-96 place-items-center border border-dashed border-[#68735A]/40 bg-[#F7F7F7] text-center"><div><p className="text-xl font-bold">No products found</p><p className="mt-2 text-sm text-[#68735A]">Try another category or check back soon.</p></div></div>
      )}
    </main>
  );
}

export default function ShopPage() {
  return <Suspense><ShopContent /></Suspense>;
}
