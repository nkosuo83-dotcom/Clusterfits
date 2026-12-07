"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import type { DeliveryRegion, StoreSettings } from "@/types/settings";

type SubmittedOrder = {
  id: string;
  items: Array<{ name: string; size: string; colour: string; quantity: number; price: number }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
};

export default function CheckoutPage() {
  const { cart, clearCart } = useStore();
  const [regions, setRegions] = useState<DeliveryRegion[]>([]);
  const [region, setRegion] = useState("");
  const [deliveryFee, setDeliveryFee] = useState<number | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useEffect(() => {
    fetch("/api/settings")
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load delivery settings.");
        const settings = await response.json() as StoreSettings;
        setRegions(settings.delivery_regions);
        const firstRegion = settings.delivery_regions[0];
        if (firstRegion) {
          setRegion(firstRegion.name);
          setDeliveryFee(firstRegion.fee);
        }
      })
      .catch((error: unknown) => setSettingsError(error instanceof Error ? error.message : "Unable to load delivery settings."))
      .finally(() => setSettingsLoading(false));
  }, []);

  function chooseRegion(value: string) {
    setRegion(value);
    setDeliveryFee(regions.find((item) => item.name === value)?.fee ?? null);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!region || deliveryFee === null) {
      setSubmitError("Please choose a delivery region before placing your order.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    const whatsappWindow = window.open("about:blank", "_blank");
    if (whatsappWindow) whatsappWindow.opener = null;
    const form = new FormData(event.currentTarget);
    const body = {
      customer_name: form.get("name"),
      phone: form.get("phone"),
      whatsapp: form.get("whatsapp"),
      email: form.get("email"),
      region,
      city: form.get("city"),
      delivery_location: form.get("location"),
      address: form.get("address"),
      instructions: form.get("instructions"),
      notes: form.get("notes"),
      items: cart,
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const orderResult = await response.json();
      if (!response.ok) throw new Error(orderResult.error || "Unable to submit your order.");

      const order = orderResult as SubmittedOrder;
      const message = [
        `*CLUSTER FITS ORDER ${order.id}*`,
        `Customer: ${body.customer_name}`,
        `Phone: ${body.phone}`,
        `WhatsApp: ${body.whatsapp || body.phone}`,
        `Location: ${body.region}, ${body.city}, ${body.delivery_location}`,
        `Address: ${body.address}`,
        "",
        "*Order:*",
        ...order.items.map((item) => `• ${item.name} | Size: ${item.size} | Colour: ${item.colour} | Qty: ${item.quantity} | GH₵ ${(item.price * item.quantity).toLocaleString("en-GH")}`),
        "",
        `Subtotal: GH₵ ${order.subtotal.toLocaleString("en-GH")}`,
        `Delivery: GH₵ ${order.deliveryFee.toLocaleString("en-GH")}`,
        `Total: GH₵ ${order.total.toLocaleString("en-GH")}`,
        body.notes ? `Notes: ${body.notes}` : "",
        body.instructions ? `Delivery instructions: ${body.instructions}` : "",
      ].join("\n");
      clearCart();
      const whatsappUrl = `https://wa.me/233241866720?text=${encodeURIComponent(message)}`;
      if (whatsappWindow) whatsappWindow.location.href = whatsappUrl;
      else window.location.assign(whatsappUrl);
    } catch (error) {
      whatsappWindow?.close();
      setSubmitError(error instanceof Error ? error.message : "Unable to submit your order.");
      setSubmitting(false);
    }
  }

  if (!cart.length) return <main className="grid min-h-[70vh] place-items-center px-5"><div className="text-center"><p className="text-xl font-bold">Your bag is empty</p><Link href="/" className="mt-4 inline-block border-b border-[#151614] pb-1 text-sm font-bold uppercase">Back to home</Link></div></main>;

  const checkoutReady = !settingsLoading && !settingsError && regions.length > 0 && region && deliveryFee !== null;

  return (
    <main className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-10 lg:px-10 lg:py-16">
      <Link href="/" className="eyebrow">CLUSTER FITS / Home</Link>
      <h1 className="editorial-serif mt-3 text-5xl lg:text-6xl">Checkout</h1>
      <form onSubmit={submit} className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="grid content-start gap-5 sm:grid-cols-2">
          <Field label="Full name" name="name" required />
          <Field label="Phone number" name="phone" required />
          <Field label="WhatsApp number" name="whatsapp" />
          <Field label="Email (optional)" name="email" type="email" />
          {regions.length > 0 ? (
            <label className="text-xs font-bold uppercase tracking-wider">Delivery region<select name="region" value={region} onChange={(event) => chooseRegion(event.currentTarget.value)} required className="mt-2 h-12 w-full border border-[#B8AA96] bg-[#F2EFE7] px-4 text-sm font-normal normal-case outline-none focus:border-[#B08D57]"><option value="">Choose a region</option>{regions.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
          ) : <div className="sm:col-span-2 border border-[#B8AA96] bg-[#B8AA96]/20 p-4 text-sm text-[#303A2D]">{settingsLoading ? "Loading delivery options..." : settingsError || "Delivery regions are being set up. Please contact CLUSTER FITS on WhatsApp before ordering."}</div>}
          <Field label="City or town" name="city" required />
          <Field label="Delivery location" name="location" required />
          {deliveryFee !== null && <div className="flex items-center justify-between border-b border-[#B8AA96] py-2 text-sm"><span>Delivery fee · {region}</span><strong>GH₵ {deliveryFee.toLocaleString("en-GH")}</strong></div>}
          <label className="sm:col-span-2 text-xs font-bold uppercase tracking-wider">Full delivery address<textarea name="address" required rows={3} className="mt-2 w-full border border-[#B8AA96] bg-[#F2EFE7] px-4 py-3 text-sm font-normal normal-case outline-none focus:border-[#B08D57]" /></label>
          <label className="sm:col-span-2 text-xs font-bold uppercase tracking-wider">Delivery instructions<textarea name="instructions" rows={2} className="mt-2 w-full border border-[#B8AA96] bg-[#F2EFE7] px-4 py-3 text-sm font-normal normal-case outline-none focus:border-[#B08D57]" /></label>
          <label className="sm:col-span-2 text-xs font-bold uppercase tracking-wider">Order notes<textarea name="notes" rows={2} className="mt-2 w-full border border-[#B8AA96] bg-[#F2EFE7] px-4 py-3 text-sm font-normal normal-case outline-none focus:border-[#B08D57]" /></label>
        </div>
        <aside className="h-fit border border-black/5 bg-[#F2EFE7] p-6 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-[.17em]">Order summary</p>
          <div className="mt-5 space-y-3 border-b border-[#B8AA96] pb-5">{cart.map((item) => <div key={`${item.productId}-${item.size}-${item.colour}`} className="flex justify-between gap-4 text-sm"><span>{item.name} × {item.quantity}<small className="block text-[#68735A]">{item.size}{item.colour && item.colour !== "Default" ? ` / ${item.colour}` : ""}</small></span><strong>GH₵ {(item.price * item.quantity).toLocaleString("en-GH")}</strong></div>)}</div>
          <div className="mt-5 space-y-3 text-sm"><div className="flex justify-between"><span>Subtotal</span><strong>GH₵ {subtotal.toLocaleString("en-GH")}</strong></div><div className="flex justify-between"><span>Delivery</span><strong>{deliveryFee === null ? "Choose region" : `GH₵ ${deliveryFee.toLocaleString("en-GH")}`}</strong></div><div className="flex justify-between border-t border-[#B8AA96] pt-4 text-base"><strong>Total</strong><strong>{deliveryFee === null ? "—" : `GH₵ ${(subtotal + deliveryFee).toLocaleString("en-GH")}`}</strong></div></div>
          {submitError && <p role="alert" className="mt-4 text-sm text-red-700">{submitError}</p>}
          <button disabled={submitting || !checkoutReady} className="mt-6 h-13 w-full bg-[#303A2D] text-sm font-bold uppercase tracking-wider text-[#F2EFE7] disabled:cursor-not-allowed disabled:opacity-50">{submitting ? "Submitting..." : settingsLoading ? "Loading delivery..." : "Submit & open WhatsApp"}</button>
          <p className="mt-3 text-center text-xs text-[#68735A]">Your order is reserved. Review the details and press Send in WhatsApp.</p>
        </aside>
      </form>
    </main>
  );
}

function Field({ label, name, type = "text", required = false }: { label: string; name: string; type?: string; required?: boolean }) {
  return <label className="text-xs font-bold uppercase tracking-wider">{label}<input name={name} type={type} required={required} className="mt-2 h-12 w-full border border-[#B8AA96] bg-[#F2EFE7] px-4 text-sm font-normal normal-case outline-none focus:border-[#B08D57]" /></label>;
}
