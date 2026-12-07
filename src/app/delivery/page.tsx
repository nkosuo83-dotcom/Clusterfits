export default function DeliveryPage() {
  return (
    <main className="mx-auto min-h-[70vh] max-w-4xl px-5 py-12 lg:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#B08D57]">Customer information</p><h1 className="mt-3 text-4xl font-black uppercase lg:text-6xl">Delivery & returns</h1>
      <div className="mt-10 space-y-8 text-[#68735A]"><section><h2 className="text-xl font-black uppercase text-[#151614]">Delivery</h2><p className="mt-3 leading-7">Delivery regions, fees and estimated delivery times are confirmed by CLUSTER FITS based on your location and order details. The administrator can configure these details as the business grows.</p></section><section><h2 className="text-xl font-black uppercase text-[#151614]">Returns & exchanges</h2><p className="mt-3 leading-7">Please contact CLUSTER FITS through WhatsApp before returning or exchanging an item. Approval, eligibility and the applicable conditions will be confirmed with your order.</p></section><section><h2 className="text-xl font-black uppercase text-[#151614]">Order confirmation</h2><p className="mt-3 leading-7">Submitting an order opens WhatsApp with your order details prefilled. You must review and press Send to complete the WhatsApp submission.</p></section></div>
    </main>
  );
}
