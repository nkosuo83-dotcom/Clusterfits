"use client";
import { MessageCircle } from "lucide-react";
import { useState } from "react";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-12 lg:px-10 lg:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#B08D57]">Get in touch</p><h1 className="mt-3 text-4xl font-black uppercase lg:text-6xl">Contact us</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <div><p className="max-w-lg text-lg leading-8 text-[#68735A]">Questions about a product, sizing, availability or delivery? Reach us directly on WhatsApp.</p><a href="https://wa.me/233241866720" className="mt-7 inline-flex h-12 items-center gap-3 bg-[#151614] px-5 text-sm font-bold uppercase text-[#F2EFE7]"><MessageCircle size={18} />WhatsApp us</a></div>
        <form onSubmit={(event) => { event.preventDefault(); setSent(true); }} className="grid gap-4">
          <input required placeholder="Your name" className="h-12 border border-[#B8AA96] px-4 text-sm" /><input required type="tel" placeholder="Phone number" className="h-12 border border-[#B8AA96] px-4 text-sm" /><textarea required placeholder="How can we help?" rows={5} className="border border-[#B8AA96] px-4 py-3 text-sm" /><button className="h-12 bg-[#151614] text-sm font-bold uppercase text-[#F2EFE7]">Send message</button>{sent && <p className="text-sm font-bold">Thank you. We will be in touch shortly.</p>}
        </form>
      </div>
    </main>
  );
}
