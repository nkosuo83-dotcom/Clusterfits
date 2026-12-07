"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { CartItem } from "@/types/store";

type StoreContextValue = {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateQuantity: (index: number, quantity: number) => void;
  removeFromCart: (index: number) => void;
  clearCart: () => void;
  cartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("cluster-fits-cart");
    if (saved) setCart(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("cluster-fits-cart", JSON.stringify(cart));
  }, [cart]);

  function addToCart(item: CartItem) {
    setCart((current) => {
      const existing = current.findIndex(
        (entry) => entry.productId === item.productId && entry.size === item.size && entry.colour === item.colour,
      );
      if (existing >= 0) {
        return current.map((entry, index) =>
          index === existing ? { ...entry, quantity: entry.quantity + item.quantity } : entry,
        );
      }
      return [...current, item];
    });
  }

  return (
    <StoreContext.Provider
      value={{
        cart,
        addToCart: (item) => {
          addToCart(item);
          setCartDrawerOpen(true);
        },
        updateQuantity: (index, quantity) =>
          setCart((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, quantity } : item)),
        removeFromCart: (index) => setCart((current) => current.filter((_, itemIndex) => itemIndex !== index)),
        clearCart: () => setCart([]),
        cartDrawerOpen,
        openCartDrawer: () => setCartDrawerOpen(true),
        closeCartDrawer: () => setCartDrawerOpen(false),
      }}
    >
      {children}
      <CartDrawer />
    </StoreContext.Provider>
  );
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider");
  return value;
}

function CartDrawer() {
  const { cart, cartDrawerOpen, closeCartDrawer, updateQuantity, removeFromCart } = useStore();
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useEffect(() => {
    if (!cartDrawerOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCartDrawer();
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [cartDrawerOpen, closeCartDrawer]);

  return (
    <div className={`fixed inset-0 z-[80] ${cartDrawerOpen ? "pointer-events-auto" : "pointer-events-none"}`} aria-hidden={!cartDrawerOpen}>
      <button onClick={closeCartDrawer} aria-label="Close cart" tabIndex={cartDrawerOpen ? 0 : -1} className={`cart-drawer-backdrop absolute inset-0 bg-[#151614]/45 backdrop-blur-[2px] transition-opacity ${cartDrawerOpen ? "opacity-100" : "opacity-0"}`} data-open={cartDrawerOpen} />
      <aside role="dialog" aria-modal="true" aria-label="Shopping bag" inert={!cartDrawerOpen} className={`cart-drawer-panel absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col bg-[#F2EFE7] shadow-2xl transition-transform duration-300 ${cartDrawerOpen ? "" : "translate-x-full"}`} data-open={cartDrawerOpen}>
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
          <div><p className="eyebrow">Your selection</p><h2 className="editorial-serif mt-1 text-2xl">Shopping bag <span className="text-sm text-[#68735A]">({cart.length})</span></h2></div>
          <button onClick={closeCartDrawer} aria-label="Close cart" className="grid h-10 w-10 place-items-center rounded-full border border-black/15 text-xl hover:bg-[#303A2D] hover:text-[#F2EFE7]">×</button>
        </div>
        <div className="flex-1 overflow-y-auto px-6">
          {cart.length ? cart.map((item, index) => (
            <div key={`${item.productId}-${item.size}-${item.colour}`} className="flex gap-4 border-b border-black/10 py-5">
              <div className="h-28 w-20 shrink-0 bg-[#B8AA96]/30">{item.image && <img src={item.image} alt={item.name} className="h-full w-full object-cover" />}</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{item.name}</p>
                <p className="mt-1 text-xs text-[#68735A]">{[item.size, item.colour].filter(Boolean).join(" / ")}</p>
                <p className="mt-2 text-sm">GH₵ {item.price.toLocaleString("en-GH")}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex h-8 items-center border border-black/15">
                    <button onClick={() => updateQuantity(index, Math.max(1, item.quantity - 1))} className="w-8">−</button>
                    <span className="w-7 text-center text-xs">{item.quantity}</span>
                    <button onClick={() => updateQuantity(index, item.quantity + 1)} className="w-8">+</button>
                  </div>
                  <button onClick={() => removeFromCart(index)} className="text-[10px] uppercase tracking-widest text-[#68735A] underline underline-offset-4">Remove</button>
                </div>
              </div>
            </div>
          )) : <p className="py-12 text-center text-sm text-[#68735A]">Your bag is waiting for something special.</p>}
        </div>
        <div className="border-t border-black/10 px-6 py-5">
          <div className="flex justify-between text-sm"><span>Subtotal</span><strong>GH₵ {total.toLocaleString("en-GH")}</strong></div>
          <p className="mt-2 text-xs text-[#68735A]">Delivery is calculated during checkout.</p>
          <a onClick={closeCartDrawer} href={cart.length ? "/checkout" : "/shop"} className="mt-5 flex h-12 items-center justify-center bg-[#303A2D] text-xs font-bold uppercase tracking-[0.16em] text-[#F2EFE7] hover:bg-[#151614]">{cart.length ? "Continue to checkout" : "Explore collection"}</a>
          <button onClick={closeCartDrawer} className="mt-4 w-full text-center text-[10px] font-bold uppercase tracking-[0.16em] text-[#68735A]">Continue shopping</button>
        </div>
      </aside>
    </div>
  );
}
