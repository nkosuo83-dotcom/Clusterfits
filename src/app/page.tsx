"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, BadgeCheck, PackageCheck, RotateCcw } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import CinematicIntro from "@/components/CinematicIntro";
import type { Product } from "@/types/store";

const lookbook = [
  {
    title: "City, after hours",
    note: "A little edge. A lot of ease.",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1100&q=85",
  },
  {
    title: "Soft structure",
    note: "Everyday pieces, considered.",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1100&q=85",
  },
  {
    title: "Off the clock",
    note: "Made for wherever the day goes.",
    image: "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1100&q=85",
  },
  {
    title: "The long way home",
    note: "A different point of view.",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1100&q=85",
  },
];

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    fetch("/api/products").then((response) => response.json()).then(setProducts).catch(() => setProducts([]));
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = hero.getBoundingClientRect();
        if (bounds.bottom > 0) {
          const image = hero.querySelector<HTMLElement>("[data-parallax-image]");
          if (image) image.style.transform = `translate3d(0, ${Math.max(-8, -bounds.top * 0.1)}px, 0) scale(1.05)`;
        }
      });
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      cancelAnimationFrame(frame);
    };
  }, []);

  const newArrivals = products.filter((product) => product.is_new);
  const featured = products.filter((product) => product.is_featured || product.is_trending);

  return (
    <main>
      <CinematicIntro />
      <section ref={heroRef} className="relative min-h-[660px] h-[calc(100svh-116px)] max-h-[1000px] overflow-hidden bg-[#303A2D] text-[#F2EFE7]">
        <img data-parallax-image src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=2200&q=90" alt="Editorial streetwear look" className="absolute inset-0 h-full w-full object-cover object-[center_30%] opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#151614]/75 via-[#151614]/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#151614]/35 via-transparent to-[#151614]/10" />
        <div className="relative mx-auto flex h-full max-w-[1600px] items-end px-6 pb-16 sm:px-10 lg:px-16 lg:pb-24">
          <div className="max-w-4xl">
            <p className="premium-fade mb-6 flex items-center gap-3 text-[9px] font-bold uppercase tracking-[.34em] text-[#F2EFE7]/85"><span className="h-px w-9 bg-[#B08D57]" /> Curated style, from Accra with intention</p>
            <h1 className="premium-fade premium-delay-1 editorial-serif max-w-4xl text-[clamp(4rem,11vw,10rem)] leading-[.82] tracking-[-.055em]">Wear the<br /><em className="font-normal text-[#D4C1A0]">feeling.</em></h1>
            <p className="premium-fade premium-delay-2 mt-7 max-w-md text-sm leading-7 text-[#F2EFE7]/80 sm:text-base">Considered pieces for the way you move, gather and show up. Find something that feels like you.</p>
            <div className="premium-fade premium-delay-2 mt-8 flex flex-wrap items-center gap-6">
              <Link href="/shop" className="group inline-flex h-13 items-center gap-5 bg-[#F2EFE7] px-6 text-[10px] font-bold uppercase tracking-[.2em] text-[#151614] shadow-xl hover:bg-[#B08D57]">
                Shop collection <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <span className="editorial-serif text-sm italic tracking-wide text-[#F2EFE7]/75">FIND YOUR FIT.</span>
            </div>
          </div>
          <div className="absolute bottom-8 right-7 hidden items-center gap-3 text-[9px] uppercase tracking-[.24em] text-[#F2EFE7]/70 md:flex"><span className="grid h-9 w-9 place-items-center rounded-full border border-[#F2EFE7]/35"><ArrowDown size={14} /></span> Scroll to explore</div>
        </div>
        <div className="absolute right-8 top-1/2 hidden -translate-y-1/2 [writing-mode:vertical-rl] text-[9px] uppercase tracking-[.3em] text-[#F2EFE7]/70 xl:block">CLUSTER FITS — NEW PERSPECTIVES</div>
      </section>

      <section className="mx-auto max-w-[1600px] px-6 py-20 sm:px-10 lg:px-16 lg:py-28">
        <div className="mb-9 flex items-end justify-between gap-5">
          <Reveal><p className="eyebrow">Fresh from the edit</p><h2 className="editorial-serif mt-3 text-4xl tracking-[-.04em] sm:text-5xl lg:text-6xl">New arrivals</h2></Reveal>
          <Link href="/shop?filter=new" className="group mb-1 flex items-center gap-2 border-b border-[#B08D57] pb-2 text-[9px] font-bold uppercase tracking-[.17em]">Explore all <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" /></Link>
        </div>
        {newArrivals.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">{newArrivals.slice(0, 8).map((product, index) => <Reveal key={product.id} delay={index * 70}><ProductCard product={product} /></Reveal>)}</div>
        ) : (
          <div className="grid min-h-56 place-items-center border border-dashed border-[#B8AA96] px-5 text-center"><div><p className="editorial-serif text-2xl">A new edit is on its way.</p><p className="mt-2 text-xs tracking-wide text-[#68735A]">New pieces will appear here as soon as they are published.</p></div></div>
        )}
      </section>

      <section className="grid lg:grid-cols-2">
        {[
          ["01 / The considered edit", "For him", "Men", "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=1500&q=90"],
          ["02 / The considered edit", "For her", "Women", "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1500&q=90"],
        ].map(([label, title, category, image]) => (
          <Link key={category} href={`/shop?category=${category}`} className="group relative h-[520px] overflow-hidden bg-[#B8AA96] sm:h-[660px]">
            <img src={image} alt={`${title} collection`} className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.035]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#151614]/70 via-[#151614]/5 to-transparent" />
            <div className="absolute bottom-10 left-7 text-[#F2EFE7] sm:bottom-14 sm:left-12">
              <p className="text-[9px] uppercase tracking-[.24em] text-[#D4C1A0]">{label}</p>
              <h2 className="editorial-serif mt-2 text-5xl tracking-[-.04em] sm:text-7xl">{title}</h2>
              <span className="mt-6 inline-flex items-center gap-4 border-b border-[#D4C1A0] pb-2 text-[9px] font-bold uppercase tracking-[.18em]">Discover the edit <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
            </div>
          </Link>
        ))}
      </section>

      <section className="bg-[#303A2D] py-20 text-[#F2EFE7] lg:py-28">
        <div className="mx-auto max-w-[1600px] px-6 sm:px-10 lg:px-16">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div><p className="text-[9px] font-bold uppercase tracking-[.25em] text-[#D4C1A0]">Frames from the everyday</p><h2 className="editorial-serif mt-3 text-4xl tracking-[-.04em] sm:text-6xl">The lookbook</h2></div>
            <p className="max-w-sm text-xs leading-6 text-[#F2EFE7]/70">A few ways to wear it. Find your own rhythm, make it yours, and take the long way around.</p>
          </Reveal>
        </div>
        <div className="lookbook-track mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-5 sm:gap-6 sm:px-10 lg:px-16">
          {lookbook.map((item, index) => (
            <Reveal key={item.title} delay={index * 80} className="min-w-[78vw] snap-start sm:min-w-[44vw] lg:min-w-[32vw]">
              <article className="group">
                <div className="relative aspect-[4/5] overflow-hidden bg-[#68735A]">
                  <img src={item.image} alt={item.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.035]" />
                  <span className="absolute left-4 top-4 text-[9px] font-bold tracking-[.2em] text-[#F2EFE7]">0{index + 1}</span>
                </div>
                <h3 className="editorial-serif mt-4 text-2xl">{item.title}</h3>
                <p className="mt-1 text-[10px] tracking-wide text-[#F2EFE7]/65">{item.note}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-6 py-20 sm:px-10 lg:px-16 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
          <Reveal><p className="eyebrow">Selected by CLUSTER FITS</p><h2 className="editorial-serif mt-3 text-4xl tracking-[-.04em] sm:text-6xl">Pieces to<br /><em>keep close.</em></h2><p className="mt-5 max-w-sm text-xs leading-6 text-[#68735A]">The pieces we can’t stop thinking about. Chosen to work hard in your wardrobe, and look even better doing it.</p><Link href="/shop" className="group mt-7 inline-flex items-center gap-3 border-b border-[#B08D57] pb-2 text-[9px] font-bold uppercase tracking-[.17em]">Browse the collection <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" /></Link></Reveal>
          {featured.length ? <div className="grid grid-cols-2 gap-4">{featured.slice(0, 2).map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="grid min-h-64 place-items-center border border-dashed border-[#B8AA96] text-center"><p className="editorial-serif px-5 text-xl">Our edit is taking shape.</p></div>}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#B8AA96]/35">
        <div className="grid min-h-[420px] lg:grid-cols-2">
          <div className="relative min-h-[300px] overflow-hidden"><img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85" alt="Fashion campaign portrait" loading="lazy" className="absolute inset-0 h-full w-full object-cover" /></div>
          <Reveal className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-16">
            <p className="eyebrow">A point of view</p><h2 className="editorial-serif mt-4 text-4xl leading-[1.05] tracking-[-.04em] sm:text-6xl">Style is personal.<br /><em>Make it yours.</em></h2>
            <p className="mt-5 max-w-md text-xs leading-6 text-[#68735A]">We bring together clothing, footwear and accessories from suppliers we believe in—so there’s room for your story in every look.</p>
            <Link href="/about" className="group mt-7 inline-flex items-center gap-3 text-[9px] font-bold uppercase tracking-[.18em]">Our story <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" /></Link>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1600px] gap-8 px-6 py-14 sm:grid-cols-3 sm:px-10 lg:px-16">
        {[
          [BadgeCheck, "Thoughtfully selected", "Curated clothing, footwear and accessories."],
          [PackageCheck, "Delivery details upfront", "Delivery options confirmed for your location."],
          [RotateCcw, "Here to help", "Talk to us about fit, orders and exchanges."],
        ].map(([Icon, title, text], index) => (
          <Reveal key={String(title)} delay={index * 70} className="flex gap-4 border-t border-[#B8AA96] pt-5">
            <Icon size={18} strokeWidth={1.4} className="shrink-0 text-[#B08D57]" /><div><h3 className="text-[10px] font-bold uppercase tracking-[.15em]">{String(title)}</h3><p className="mt-2 text-xs text-[#68735A]">{String(text)}</p></div>
          </Reveal>
        ))}
      </section>
    </main>
  );
}
