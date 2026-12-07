"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart } = useStore();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <main className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-10 lg:px-10 lg:py-16">
      <h1 className="text-4xl font-black uppercase lg:text-6xl">Your bag</h1>
      {cart.length === 0 ? (
        <div className="mt-10 grid min-h-80 place-items-center border border-dashed border-[#68735A]/40 bg-[#F7F7F7] text-center"><div><p className="text-xl font-bold">Your bag is empty</p><Link href="/shop" className="mt-5 inline-block border-b border-[#151614] pb-1 text-sm font-bold uppercase">Continue shopping</Link></div></div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="divide-y divide-[#B8AA96] border-y border-[#B8AA96]">
            {cart.map((item, index) => (
              <div key={`${item.productId}-${item.size}-${item.colour}`} className="grid grid-cols-[100px_1fr] gap-4 py-5 sm:grid-cols-[140px_1fr_auto]">
                <div className="aspect-[4/5] bg-[#B8AA96]">{item.image && <img src={item.image} alt={item.name} className="h-full w-full object-cover" />}</div>
                <div><p className="font-bold">{item.name}</p>{item.size && <p className="mt-2 text-xs text-[#68735A]">Size: {item.size}</p>} {item.colour && <p className="text-xs text-[#68735A]">Colour: {item.colour}</p>}<div className="mt-4 flex h-10 w-32 items-center border border-[#B8AA96]"><button onClick={() => updateQuantity(index, Math.max(1, item.quantity - 1))} className="grid h-full w-10 place-items-center"><Minus size={14} /></button><span className="w-12 text-center text-sm">{item.quantity}</span><button onClick={() => updateQuantity(index, item.quantity + 1)} className="grid h-full w-10 place-items-center"><Plus size={14} /></button></div></div>
                <div className="col-start-2 flex justify-between sm:col-start-auto sm:block sm:text-right"><p className="font-bold">GH₵ {(item.price * item.quantity).toLocaleString("en-GH")}</p><button onClick={() => removeFromCart(index)} className="mt-4 text-[#68735A] sm:block" aria-label="Remove item"><Trash2 size={17} /></button></div>
              </div>
            ))}
          </div>
          <aside className="h-fit bg-[#F2EFE7] p-6"><p className="text-lg font-black uppercase">Order summary</p><div className="mt-6 flex justify-between border-b border-[#B8AA96] pb-5 text-sm"><span>Subtotal</span><strong>GH₵ {subtotal.toLocaleString("en-GH")}</strong></div><p className="mt-4 text-xs leading-5 text-[#68735A]">Delivery charges are confirmed at checkout.</p><Link href="/checkout" className="mt-6 flex h-13 items-center justify-center bg-[#151614] text-sm font-bold uppercase text-[#F2EFE7]">Checkout</Link></aside>
        </div>
      )}
    </main>
  );
}
