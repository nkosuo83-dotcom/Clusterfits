import Link from "next/link";
import { Camera, MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto bg-[#151614] text-[#F2EFE7]">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 md:grid-cols-4 lg:px-10">
        <div>
          <p className="text-xl font-black tracking-[0.16em]">CLUSTER FITS</p>
          <p className="mt-2 text-xs font-bold tracking-[0.32em] text-[#68735A]">FIND YOUR FIT.</p>
        </div>
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#68735A]">Shop</p>
          <div className="flex flex-col gap-3 text-sm"><Link href="/shop">Shop All</Link><Link href="/shop?category=Men">Men</Link><Link href="/shop?category=Women">Women</Link></div>
        </div>
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#68735A]">Information</p>
          <div className="flex flex-col gap-3 text-sm"><Link href="/about">About Us</Link><Link href="/delivery">Delivery & Returns</Link><Link href="/contact">Contact Us</Link></div>
        </div>
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#68735A]">Stay connected</p>
          <div className="flex gap-3">
            <a href="https://wa.me/233241866720" aria-label="WhatsApp" className="grid h-10 w-10 place-items-center rounded-full border border-[#F2EFE7]/20"><MessageCircle size={18} /></a>
            <a href="https://instagram.com" aria-label="Instagram" className="grid h-10 w-10 place-items-center rounded-full border border-[#F2EFE7]/20"><Camera size={18} /></a>
          </div>
        </div>
      </div>
      <div className="border-t border-[#F2EFE7]/10 px-5 py-5 text-center text-[10px] uppercase tracking-[0.16em] text-[#68735A]">© 2026 CLUSTER FITS <span className="mx-2 text-[#B08D57]">•</span> FIND YOUR FIT.</div>
    </footer>
  );
}
