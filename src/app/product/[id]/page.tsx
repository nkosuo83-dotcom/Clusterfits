"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Minus, Plus, ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import type { Product } from "@/types/store";

function ProductContent() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [size, setSize] = useState("");
  const [colour, setColour] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart } = useStore();

  useEffect(() => {
    fetch(`/api/products/${id}`).then((response) => response.ok ? response.json() : null).then((data: Product | null) => {
      setProduct(data);
      if (data) setColour(data.colours[0] || "");
    });
    fetch("/api/products").then((response) => response.json()).then((items: Product[]) => setRelated(items.filter((item) => item.id !== id).slice(0, 4)));
  }, [id]);

  if (!product) return <main className="grid min-h-[70vh] place-items-center"><p className="eyebrow animate-pulse">Preparing your piece...</p></main>;
  const currentProduct = product;
  const gallery = product.images.length ? product.images : [""];
  const selectedImage = (colour && product.variant_images?.[colour]) || gallery[activeImage] || "";
  const stockKey = `${size || product.sizes[0] || "One Size"}|${colour || product.colours[0] || "Default"}`;
  const stock = product.variants[stockKey] ?? (product.sizes.length || product.colours.length ? 0 : 99);

  function chooseColour(item: string) {
    setColour(item);
    const mappedImage = product?.variant_images?.[item];
    if (mappedImage && product) {
      const imageIndex = product.images.indexOf(mappedImage);
      if (imageIndex >= 0) setActiveImage(imageIndex);
    }
  }

  function add() {
    if ((currentProduct.sizes.length && !size) || (currentProduct.colours.length && !colour)) return;
    if (stock < quantity) return;
    addToCart({
      productId: currentProduct.id,
      name: currentProduct.name,
      image: selectedImage,
      price: currentProduct.sale_price || currentProduct.price,
      size: size || (currentProduct.sizes.length ? "" : "One Size"),
      colour: colour || (currentProduct.colours.length ? "" : "Default"),
      quantity,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  }

  return (
    <main>
      <div className="mx-auto max-w-[1600px] px-5 pt-6 sm:px-10 lg:px-16">
        <Link href="/shop" className="inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[.17em] text-[#68735A]"><ArrowLeft size={13} /> Back to collection</Link>
      </div>
      <div className="mx-auto grid max-w-[1600px] gap-8 px-5 pb-20 pt-6 sm:px-10 lg:grid-cols-[1.15fr_.85fr] lg:gap-16 lg:px-16 lg:pb-28 lg:pt-10">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[84px_1fr] lg:gap-4">
          {gallery.length > 1 && <div className="order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col sm:overflow-visible">
            {gallery.map((image, index) => <button key={image || index} onClick={() => setActiveImage(index)} aria-label={`View image ${index + 1}`} className={`h-20 w-16 shrink-0 overflow-hidden border ${activeImage === index ? "border-[#B08D57]" : "border-transparent opacity-65 hover:opacity-100"}`}><img src={image} alt="" className="h-full w-full object-cover" /></button>)}
          </div>}
          <div className="relative order-1 aspect-[4/5] overflow-hidden bg-[#B8AA96]/25 sm:order-2">
            {selectedImage ? <img key={selectedImage} src={selectedImage} alt={product.name} className="gallery-image-enter h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-[9px] uppercase tracking-[.2em] text-[#68735A]">Image coming soon</div>}
            <div className="absolute bottom-4 right-4 flex gap-1">
              <button onClick={() => setActiveImage((activeImage - 1 + gallery.length) % gallery.length)} aria-label="Previous image" className="grid h-10 w-10 place-items-center bg-[#F2EFE7]/90"><ArrowLeft size={15} /></button>
              <button onClick={() => setActiveImage((activeImage + 1) % gallery.length)} aria-label="Next image" className="grid h-10 w-10 place-items-center bg-[#F2EFE7]/90"><ArrowRight size={15} /></button>
            </div>
          </div>
        </div>

        <div className="lg:sticky lg:top-32 lg:h-fit lg:py-8">
          <p className="eyebrow">{product.category} <span className="mx-2 text-[#B08D57]">/</span> CLUSTER FITS selection</p>
          <h1 className="editorial-serif mt-4 text-4xl leading-[.98] tracking-[-.045em] sm:text-5xl lg:text-6xl">{product.name}</h1>
          <div className="mt-5 flex items-center gap-3">
            <p className="text-sm font-bold tracking-wide">GH₵ {(product.sale_price || product.price).toLocaleString("en-GH")}</p>
            {product.sale_price && <p className="text-xs text-[#68735A] line-through">GH₵ {product.price.toLocaleString("en-GH")}</p>}
            {product.is_sale && <span className="border border-[#B08D57] px-2 py-1 text-[8px] font-bold uppercase tracking-[.14em]">Special price</span>}
          </div>
          <p className="mt-5 max-w-lg text-xs leading-6 text-[#68735A]">{product.description || "A considered addition to your everyday rotation."}</p>

          {product.colours.length > 0 && <div className="mt-8 border-t border-[#B8AA96] pt-5">
            <div className="mb-3 flex justify-between text-[9px] font-bold uppercase tracking-[.16em]"><span>Colour</span><span className="font-normal normal-case tracking-normal text-[#68735A]">{colour}</span></div>
            <div className="flex flex-wrap gap-2">{product.colours.map((item, index) => <button key={item} onClick={() => chooseColour(item)} className={`group flex items-center gap-2 border px-3 py-2 text-[10px] ${colour === item ? "border-[#303A2D] bg-[#303A2D] text-[#F2EFE7]" : "border-[#B8AA96] hover:border-[#303A2D]"}`}><span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: ["#151614", "#B8AA96", "#68735A", "#F2EFE7"][index % 4] }} />{item}</button>)}</div>
          </div>}

          {product.sizes.length > 0 && <div className="mt-7 border-t border-[#B8AA96] pt-5">
            <div className="mb-3 flex justify-between text-[9px] font-bold uppercase tracking-[.16em]"><span>Select size</span><span className="text-[#68735A]">Size guide</span></div>
            <div className="flex flex-wrap gap-2">{product.sizes.map((item) => {
              const variantKey = `${item}|${colour || product.colours[0] || "Default"}`;
              const available = (product.variants[variantKey] || 0) > 0;
              return <button key={item} disabled={!available} onClick={() => setSize(item)} className={`relative h-11 min-w-12 border px-3 text-[10px] ${size === item ? "border-[#303A2D] bg-[#303A2D] text-[#F2EFE7]" : "border-[#B8AA96] hover:border-[#303A2D]"} disabled:cursor-not-allowed disabled:opacity-35`}><span className={available ? "" : "line-through"}>{item}</span></button>;
            })}</div>
          </div>}

          <div className="mt-8 flex gap-3">
            <div className="flex h-12 items-center border border-[#B8AA96]"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity" className="grid h-full w-10 place-items-center"><Minus size={13} /></button><span className="w-8 text-center text-xs">{quantity}</span><button onClick={() => setQuantity(Math.min(Math.max(1, stock), quantity + 1))} aria-label="Increase quantity" className="grid h-full w-10 place-items-center"><Plus size={13} /></button></div>
            <button onClick={add} disabled={stock <= 0 || currentProduct.status !== "available"} className="group flex h-12 flex-1 items-center justify-center gap-3 bg-[#303A2D] text-[9px] font-bold uppercase tracking-[.2em] text-[#F2EFE7] hover:bg-[#151614] disabled:cursor-not-allowed disabled:opacity-40">{added ? "Added to your bag" : currentProduct.status === "out_of_stock" || stock <= 0 ? "Currently unavailable" : "Add to bag"}<ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></button>
          </div>
          <p className="mt-3 min-h-4 text-[10px] text-[#68735A]">{currentProduct.status === "out_of_stock" ? "This piece is currently out of stock. Browse the collection or check back soon." : stock > 0 && stock <= 5 ? `Only ${stock} left in this selection.` : stock > 5 ? "Available now." : "Select an available option."}</p>

          <div className="mt-7 divide-y divide-[#B8AA96] border-y border-[#B8AA96]">
            <details className="group py-4"><summary className="flex cursor-pointer list-none justify-between text-[9px] font-bold uppercase tracking-[.16em]">Details <span className="transition-transform group-open:rotate-45">+</span></summary><p className="mt-3 text-xs leading-6 text-[#68735A]">{product.description || "An effortless piece selected to complement your personal style."}{product.material ? ` Material: ${product.material}.` : ""}{product.specifications ? ` ${product.specifications}` : ""}</p></details>
            <details className="group py-4"><summary className="flex cursor-pointer list-none justify-between text-[9px] font-bold uppercase tracking-[.16em]">Delivery & exchanges <span className="transition-transform group-open:rotate-45">+</span></summary><p className="mt-3 text-xs leading-6 text-[#68735A]">Delivery rates and timing are confirmed for your location at checkout. Contact us on WhatsApp for support with exchanges.</p></details>
          </div>
        </div>
      </div>

      {related.length > 0 && <section className="bg-[#303A2D] px-5 py-16 text-[#F2EFE7] sm:px-10 lg:px-16 lg:py-20">
        <div className="mx-auto max-w-[1600px]"><Reveal><p className="text-[9px] font-bold uppercase tracking-[.22em] text-[#D4C1A0]">Continue the edit</p><h2 className="editorial-serif mt-2 text-4xl">You might also like</h2></Reveal><div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-6">{related.map((item, index) => <Reveal key={item.id} delay={index * 70}><ProductCard product={item} /></Reveal>)}</div></div>
      </section>}
    </main>
  );
}

export default function ProductPage() {
  return <Suspense><ProductContent /></Suspense>;
}
