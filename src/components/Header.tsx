"use client";

import Link from "next/link";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { useStore } from "./StoreProvider";

export default function Header() {
  const [open, setOpen] = useState(false);
  const { cart, openCartDrawer } = useStore();
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
    <div className="bg-[#151614] px-5 py-2 text-center text-[9px] font-bold uppercase tracking-[0.22em] text-[#F2EFE7]/85">
    Curated fashion in Ghana <span className="mx-2 text-[#B08D57]">•</span> Order via WhatsApp
    </div>
    <header className="sticky top-0 z-50 border-b border-black/8 bg-[#F2EFE7]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-[1440px] items-center px-5 lg:h-20 lg:px-10">
        <button className="mr-4 grid h-10 w-10 place-items-center rounded-full hover:bg-[#B8AA96]/25 lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <Link href="/" className="mr-auto leading-none">
          <span className="editorial-serif block text-xl tracking-[0.16em]">CLUSTER FITS</span>
          <span className="mt-1 block text-[9px] font-bold tracking-[0.38em] text-[#68735A]">FIND YOUR FIT.</span>
        </Link>
        <nav className={`absolute left-0 right-0 top-full flex flex-col gap-0 overflow-hidden border-t border-black/10 bg-[#F2EFE7] px-5 shadow-[0_18px_40px_rgba(0,0,0,0.08)] transition-all duration-300 lg:static lg:visible lg:max-h-none lg:translate-y-0 lg:flex-row lg:items-center lg:gap-7 lg:border-0 lg:bg-transparent lg:p-0 lg:opacity-100 lg:shadow-none ${open ? "visible max-h-80 translate-y-0 py-3 opacity-100" : "invisible max-h-0 -translate-y-2 py-0 opacity-0"}`}>
          {[
            ["Home", "/"],
            ["Shop", "/shop"],
            ["New In", "/shop?filter=new"],
            ["Men", "/shop?category=Men"],
            ["Women", "/shop?category=Women"],
          ].map(([label, href]) => (
            <Link key={label} href={href} onClick={() => setOpen(false)} className="group border-b border-black/5 py-4 text-xs font-bold uppercase tracking-[0.12em] lg:border-0 lg:py-3">
              <span className="relative">{label}<span className="absolute -bottom-2 left-0 h-px w-0 bg-[#151614] transition-all group-hover:w-full" /></span>
            </Link>
          ))}
        </nav>
        <div className="ml-5 flex items-center gap-4 lg:ml-8">
          <Link href="/shop" aria-label="Search" className="grid h-9 w-9 place-items-center rounded-full hover:bg-[#B8AA96]/25"><Search size={19} /></Link>
          <button onClick={openCartDrawer} className="relative grid h-9 w-9 place-items-center rounded-full hover:bg-[#B8AA96]/25" aria-label="Open shopping bag">
            <ShoppingBag size={21} />
            {count > 0 && <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B08D57] px-1 text-[10px] font-bold text-[#151614]">{count}</span>}
          </button>
        </div>
      </div>
    </header>
    </>
  );
}
