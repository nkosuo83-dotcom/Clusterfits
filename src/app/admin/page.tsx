"use client";

import { useEffect, useState } from "react";
import { BarChart3, Box, LogOut, PackagePlus, Settings2, ShoppingBag } from "lucide-react";
import type { Product } from "@/types/store";
import type { StoreSettings } from "@/types/settings";

type Order = Record<string, unknown> & { id: string; status: string; customer_name: string; total: number; created_at: string; items: unknown[] };

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState("overview");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [authConfigured, setAuthConfigured] = useState(true);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>({ delivery_regions: [], delivery_policy: "", returns_policy: "" });

  async function load() {
    const productResponse = await fetch("/api/products");
    if (productResponse.ok) setProducts(await productResponse.json());
    const orderResponse = await fetch("/api/orders");
    if (orderResponse.ok) setOrders(await orderResponse.json());
    const settingsResponse = await fetch("/api/settings");
    if (settingsResponse.ok) setStoreSettings(await settingsResponse.json());
  }

  useEffect(() => {
    fetch("/api/auth/session").then((response) => response.json()).then((data) => {
      setAuthConfigured(data.configured);
      if (data.authenticated) {
        setAuthenticated(true);
        load();
      }
    });
  }, []);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    if (!response.ok) {
      const result = await response.json();
      setError(result.error || "Unable to sign in.");
      return;
    }
    setAuthenticated(true);
    setError("");
    load();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setEditing(null);
  }

  if (!authenticated) return (
    <main className="relative grid min-h-[75vh] place-items-center overflow-hidden bg-[#B8AA96] px-5">
      <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full border border-[#151614]/10" />
      <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full border border-[#B08D57]/15" />
      <form onSubmit={login} className="relative w-full max-w-sm border border-black/5 bg-[#F2EFE7] p-8 shadow-[0_24px_70px_rgba(17,17,17,0.12)]">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#B08D57]">Private access</p>
        <h1 className="mt-3 text-3xl font-black uppercase">Admin login</h1>
        {!authConfigured && <p className="mt-5 bg-[#B8AA96]/30 px-3 py-2 text-sm text-[#303A2D]">Admin access is not configured. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET in the server environment.</p>}
        {error && <p className="mt-5 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <label className="mt-6 block text-xs font-bold uppercase tracking-wider">Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required className="mt-2 h-12 w-full border border-[#B8AA96] px-4 text-sm outline-none focus:border-[#151614]" /></label>
        <button disabled={!authConfigured} className="mt-5 h-12 w-full bg-[#151614] text-sm font-bold uppercase text-[#F2EFE7] shadow-[0_12px_28px_rgba(17,17,17,0.16)] hover:-translate-y-0.5 hover:bg-[#303A2D] disabled:cursor-not-allowed disabled:opacity-50">Sign in</button>
      </form>
    </main>
  );

  const counts = {
    products: products.length,
    available: products.filter((product) => product.status === "available").length,
    out: products.filter((product) => product.status === "out_of_stock").length,
    drafts: products.filter((product) => product.status === "draft").length,
  };
  const lowStockProducts = products.filter((product) => {
    if (product.status !== "available") return false;
    const stock = Object.values(product.variants).reduce((sum, quantity) => sum + quantity, 0);
    return stock > 0 && stock <= product.low_stock_threshold;
  });

  return (
    <main className="min-h-[75vh] bg-[#F2EFE7]">
      <div className="mx-auto flex max-w-[1440px]">
        <aside className="hidden w-64 shrink-0 bg-[#151614] p-6 text-[#F2EFE7] md:block">
          <p className="text-sm font-black tracking-[0.16em]">CLUSTER FITS</p>
          <p className="mt-1 text-[8px] font-bold tracking-[0.34em] text-[#68735A]">ADMIN SUITE</p>
          <nav className="mt-8 space-y-2">
            {[
              ["overview", "Overview", BarChart3],
              ["products", "Products", ShoppingBag],
              ["add", "Add product", PackagePlus],
              ["orders", "Orders", Box],
              ["settings", "Store settings", Settings2],
            ].map(([key, label, Icon]) => (
              <button key={String(key)} onClick={() => setTab(String(key))} className={`flex h-11 w-full items-center gap-3 rounded-sm px-3 text-left text-xs font-bold uppercase tracking-[0.08em] ${tab === key ? "bg-[#F2EFE7] text-[#151614] shadow-lg" : "text-[#F2EFE7]/65 hover:bg-[#F2EFE7]/5 hover:text-[#F2EFE7]"}`}><Icon size={17} />{String(label)}</button>
            ))}
          </nav>
          <button onClick={logout} className="mt-12 flex items-center gap-3 text-sm text-[#F2EFE7]/70"><LogOut size={17} /> Sign out</button>
        </aside>
        <section className="min-w-0 flex-1 p-5 lg:p-8">
          <div className="mb-6 flex gap-2 overflow-x-auto md:hidden">{["overview", "products", "add", "orders", "settings"].map((key) => <button key={key} onClick={() => setTab(key)} className={`h-9 shrink-0 px-3 text-xs font-bold uppercase ${tab === key ? "bg-[#151614] text-[#F2EFE7]" : "bg-[#F2EFE7]"}`}>{key}</button>)}</div>
          {tab === "overview" && (
            <div>
              <div className="flex items-end justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#B08D57]">Store overview</p><h1 className="mt-2 text-3xl font-black uppercase">Dashboard</h1></div><p className="hidden text-xs text-[#68735A] sm:block">CLUSTER FITS CONTROL CENTER</p></div>
              <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
                {[
                  [counts.products, "Total products", "All catalog entries"],
                  [counts.available, "Available", "Live on storefront"],
                  [counts.out, "Out of stock", "Needs inventory"],
                  [lowStockProducts.length, "Low stock", "Review replenishment"],
                  [counts.drafts, "Drafts", "Not published"],
                ].map(([value, label, detail]) => (
                  <div key={String(label)} className="border border-black/5 bg-[#F2EFE7] p-5 shadow-[0_10px_30px_rgba(17,17,17,0.04)]"><p className="text-4xl font-black tracking-tight">{value}</p><p className="mt-3 text-[10px] font-bold uppercase tracking-[0.12em]">{String(label)}</p><p className="mt-1 text-xs text-[#68735A]">{String(detail)}</p></div>
                ))}
              </div>
              {lowStockProducts.length > 0 && <div className="mt-6 border border-[#B08D57]/40 bg-[#B08D57]/10 p-5"><p className="text-sm font-black uppercase">Low-stock alert</p><ul className="mt-3 divide-y divide-[#B8AA96]">{lowStockProducts.map((product) => <li key={product.id} className="flex justify-between gap-4 py-3 text-sm"><span>{product.name}</span><strong>{Object.values(product.variants).reduce((sum, quantity) => sum + quantity, 0)} left</strong></li>)}</ul></div>}
              <div className="mt-6 border border-black/5 bg-[#F2EFE7] p-5 shadow-[0_10px_30px_rgba(17,17,17,0.04)]">
                <div className="flex items-center justify-between"><p className="text-sm font-black uppercase">Recent orders</p><span className="h-2 w-2 rounded-full bg-[#B08D57]" /></div>
                {orders.length ? <div className="mt-4 divide-y">{orders.slice(0, 5).map((order) => <div key={order.id} className="flex justify-between py-4 text-sm"><span><strong>{order.id}</strong><small className="ml-2 text-[#68735A]">{order.customer_name}</small></span><strong className="text-xs uppercase">{order.status}</strong></div>)}</div> : <p className="mt-5 border-t border-[#B8AA96] pt-5 text-sm text-[#68735A]">No incoming orders yet.</p>}
              </div>
            </div>
          )}
          {tab === "products" && <ProductTable products={products} onChange={load} onEdit={(product) => { setEditing(product); setTab("add"); }} />}
          {tab === "add" && <ProductForm product={editing} onSaved={() => { setEditing(null); load(); setTab("products"); }} onCancel={() => { setEditing(null); setTab("products"); }} />}
          {tab === "orders" && <OrdersTable orders={orders} onChange={load} />}
          {tab === "settings" && <DeliverySettings settings={storeSettings} onSaved={(settings) => setStoreSettings(settings)} />}
        </section>
      </div>
    </main>
  );
}

function DeliverySettings({ settings, onSaved }: { settings: StoreSettings; onSaved: (settings: StoreSettings) => void }) {
  const [regions, setRegions] = useState(settings.delivery_regions);
  const [deliveryPolicy, setDeliveryPolicy] = useState(settings.delivery_policy);
  const [returnsPolicy, setReturnsPolicy] = useState(settings.returns_policy);
  const [newRegion, setNewRegion] = useState("");
  const [newFee, setNewFee] = useState("");
  const [newEta, setNewEta] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const response = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delivery_regions: regions, delivery_policy: deliveryPolicy, returns_policy: returnsPolicy }),
    });
    const result = await response.json();
    setSaving(false);
    if (!response.ok) {
      setMessage(result.error || "Could not save settings.");
      return;
    }
    onSaved(result);
    setMessage("Store settings saved.");
  }

  function addRegion() {
    const name = newRegion.trim();
    const fee = Number(newFee);
    if (!name || !Number.isFinite(fee) || fee < 0 || regions.some((region) => region.name.toLowerCase() === name.toLowerCase())) {
      setMessage("Enter a unique region and a valid delivery fee.");
      return;
    }
    setRegions((current) => [...current, { name, fee, estimated_time: newEta.trim() }]);
    setNewRegion("");
    setNewFee("");
    setNewEta("");
    setMessage("");
  }

  return (
    <div>
      <p className="eyebrow">Store configuration</p>
      <h1 className="editorial-serif mt-2 text-4xl">Delivery & returns</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#68735A]">Set the regions you serve and their charges. Customers choose a configured region at checkout; they cannot enter or change the fee.</p>
      <form onSubmit={save} className="mt-7 space-y-6">
        <section className="border border-black/5 bg-[#F2EFE7] p-5 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-[.15em]">Delivery regions</h2>
          {regions.length > 0 && <div className="mt-4 space-y-3">{regions.map((region, index) => (
            <div key={`${region.name}-${index}`} className="grid gap-3 border-t border-[#B8AA96] pt-3 sm:grid-cols-[1fr_150px_1fr_auto]">
              <label className="text-[9px] font-bold uppercase tracking-wider">Region<input value={region.name} onChange={(event) => { const name = event.currentTarget.value; setRegions((current) => current.map((item, row) => row === index ? { ...item, name } : item)); }} className="mt-1 h-10 w-full border border-[#B8AA96] bg-[#F2EFE7] px-3 text-sm font-normal normal-case" /></label>
              <label className="text-[9px] font-bold uppercase tracking-wider">Fee (GH₵)<input type="number" min="0" step="0.01" value={region.fee} onChange={(event) => { const fee = Number(event.currentTarget.value); setRegions((current) => current.map((item, row) => row === index ? { ...item, fee } : item)); }} className="mt-1 h-10 w-full border border-[#B8AA96] bg-[#F2EFE7] px-3 text-sm font-normal normal-case" /></label>
              <label className="text-[9px] font-bold uppercase tracking-wider">Estimated delivery<input value={region.estimated_time} onChange={(event) => { const estimated_time = event.currentTarget.value; setRegions((current) => current.map((item, row) => row === index ? { ...item, estimated_time } : item)); }} placeholder="Optional" className="mt-1 h-10 w-full border border-[#B8AA96] bg-[#F2EFE7] px-3 text-sm font-normal normal-case" /></label>
              <button type="button" onClick={() => setRegions((current) => current.filter((_, row) => row !== index))} aria-label={`Remove ${region.name}`} className="self-end px-3 py-2 text-[9px] font-bold uppercase text-[#68735A] underline">Remove</button>
            </div>
          ))}</div>}
          <div className="mt-5 grid gap-3 border-t border-[#B8AA96] pt-4 sm:grid-cols-[1fr_150px_1fr_auto]">
            <input value={newRegion} onChange={(event) => setNewRegion(event.target.value)} placeholder="New region" aria-label="New region name" className="h-10 border border-[#B8AA96] bg-[#F2EFE7] px-3 text-sm" />
            <input type="number" min="0" step="0.01" value={newFee} onChange={(event) => setNewFee(event.target.value)} placeholder="Fee GH₵" aria-label="New delivery fee" className="h-10 border border-[#B8AA96] bg-[#F2EFE7] px-3 text-sm" />
            <input value={newEta} onChange={(event) => setNewEta(event.target.value)} placeholder="Estimated delivery (optional)" aria-label="Estimated delivery time" className="h-10 border border-[#B8AA96] bg-[#F2EFE7] px-3 text-sm" />
            <button type="button" onClick={addRegion} className="h-10 bg-[#303A2D] px-4 text-[9px] font-bold uppercase tracking-wider text-[#F2EFE7]">Add region</button>
          </div>
          {!regions.length && <p className="mt-3 text-xs text-[#68735A]">Add at least one region before customers can check out.</p>}
        </section>
        <label className="block border border-black/5 bg-[#F2EFE7] p-5 text-[10px] font-bold uppercase tracking-[.15em] shadow-sm">Delivery policy<textarea value={deliveryPolicy} onChange={(event) => setDeliveryPolicy(event.target.value)} rows={4} className="mt-3 w-full border border-[#B8AA96] bg-[#F2EFE7] px-4 py-3 text-sm font-normal normal-case leading-6" placeholder="Explain delivery coverage, handoff and timing." /></label>
        <label className="block border border-black/5 bg-[#F2EFE7] p-5 text-[10px] font-bold uppercase tracking-[.15em] shadow-sm">Returns & exchange policy<textarea value={returnsPolicy} onChange={(event) => setReturnsPolicy(event.target.value)} rows={4} className="mt-3 w-full border border-[#B8AA96] bg-[#F2EFE7] px-4 py-3 text-sm font-normal normal-case leading-6" placeholder="Explain how customers can request help with returns or exchanges." /></label>
        {message && <p role="status" className="text-sm text-[#303A2D]">{message}</p>}
        <button disabled={saving} className="h-12 bg-[#303A2D] px-6 text-[9px] font-bold uppercase tracking-[.17em] text-[#F2EFE7] disabled:opacity-60">{saving ? "Saving..." : "Save store settings"}</button>
      </form>
    </div>
  );
}

function ProductTable({ products, onChange, onEdit }: { products: Product[]; onChange: () => void; onEdit: (product: Product) => void }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  async function remove(id: string) {
    if (!confirm("Permanently delete this product?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    onChange();
  }
  const categories = Array.from(new Set(products.map((product) => product.category).filter(Boolean)));
  const visible = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()) &&
    (status === "all" || product.status === status) &&
    (category === "all" || product.category === category),
  );
  return (
    <div>
      <h1 className="text-3xl font-black uppercase">Products</h1>
      <div className="mt-6 flex flex-wrap gap-3">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" className="h-11 min-w-52 border border-[#B8AA96] bg-[#F2EFE7] px-4 text-sm" />
        <select value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 border border-[#B8AA96] bg-[#F2EFE7] px-3 text-sm"><option value="all">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select>
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-11 border border-[#B8AA96] bg-[#F2EFE7] px-3 text-sm"><option value="all">All statuses</option><option value="available">Available</option><option value="draft">Draft</option><option value="out_of_stock">Out of stock</option><option value="unpublished">Unpublished</option></select>
      </div>
      <div className="mt-4 overflow-x-auto bg-[#F2EFE7]">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="border-b text-xs uppercase text-[#68735A]"><tr><th className="p-4">Product</th><th>Category</th><th>Price</th><th>Status</th><th className="pr-4 text-right">Actions</th></tr></thead>
          <tbody>{visible.map((product) => <tr key={product.id} className="border-b"><td className="p-4"><div className="flex items-center gap-3">{product.images[0] ? <img src={product.images[0]} alt="" className="h-12 w-10 object-cover" /> : <div className="h-12 w-10 bg-[#B8AA96]" />}<strong>{product.name}</strong></div></td><td>{product.category}</td><td>GH₵ {product.price.toLocaleString("en-GH")}</td><td><span className="rounded-full bg-[#B8AA96] px-2 py-1 text-xs">{product.status}</span></td><td className="pr-4 text-right"><button onClick={() => onEdit(product)} className="mr-4 text-xs font-bold">Edit</button><button onClick={() => remove(product.id)} className="text-xs font-bold text-red-700">Delete</button></td></tr>)}</tbody>
        </table>
        {visible.length === 0 && <p className="p-6 text-sm text-[#68735A]">No products match these filters.</p>}
      </div>
    </div>
  );
}

function ProductForm({ product, onSaved, onCancel }: { product: Product | null; onSaved: () => void; onCancel: () => void }) {
  const [images, setImages] = useState<string[]>(product?.images || []);
  const [variantColours, setVariantColours] = useState<string[]>(product?.colours || []);
  const [variantImages, setVariantImages] = useState<Record<string, string>>(product?.variant_images || {});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
    const form = new FormData();
    form.append("file", file);
    const response = await fetch("/api/upload", { method: "POST", body: form });
    if (response.ok) {
      const data = await response.json();
      uploaded.push(data.url);
    } else {
      const data = await response.json();
      alert(data.error || "Image upload failed.");
    }
    }
    setImages((current) => [...current, ...uploaded]);
    setUploading(false);
  }

  function removeImage(index: number) {
    setImages((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  function moveImage(from: number, to: number) {
    setImages((current) => {
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    const form = new FormData(event.currentTarget);
    const sizes = String(form.get("sizes") || "").split(",").map((value) => value.trim()).filter(Boolean);
    const colours = String(form.get("colours") || "").split(",").map((value) => value.trim()).filter(Boolean);
    const variantStock = Number(form.get("stock") || 0);
    const variants: Record<string, number> = product?.variants ? { ...product.variants } : {};
    const sizeList = sizes.length ? sizes : ["One Size"];
    const colourList = colours.length ? colours : ["Default"];
    for (const size of sizeList) for (const colour of colourList) variants[`${size}|${colour}`] = variantStock;
    const body = {
      name: form.get("name"), description: form.get("description"), category: form.get("category"),
      specifications: form.get("specifications"), material: form.get("material"),
      tags: String(form.get("tags") || "").split(",").map((value) => value.trim()).filter(Boolean),
      price: Number(form.get("price")), sale_price: form.get("sale_price") ? Number(form.get("sale_price")) : null,
      sizes, colours, variants, images, status: form.get("status"),
      variant_images: variantImages,
      is_new: form.get("is_new") === "on", is_featured: form.get("is_featured") === "on",
      is_trending: form.get("is_trending") === "on", is_sale: form.get("is_sale") === "on",
      supplier_name: form.get("supplier_name"), supplier_cost: form.get("supplier_cost") ? Number(form.get("supplier_cost")) : null,
      supplier_notes: form.get("supplier_notes"), low_stock_threshold: Number(form.get("low_stock") || 5),
    };
    await fetch(product ? `/api/products/${product.id}` : "/api/products", {
      method: product ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);
    onSaved();
  }

  return (
    <div>
      <h1 className="text-3xl font-black uppercase">{product ? "Edit product" : "Add product"}</h1>
      <form onSubmit={save} className="mt-6 grid gap-5 bg-[#F2EFE7] p-5 lg:grid-cols-2 lg:p-8">
        <AdminField label="Product name" name="name" required defaultValue={product?.name} />
        <AdminField label="Category" name="category" required defaultValue={product?.category} />
        <label className="lg:col-span-2 text-xs font-bold uppercase tracking-wider">Description<textarea name="description" defaultValue={product?.description || ""} rows={4} className="mt-2 w-full border border-[#B8AA96] px-4 py-3 text-sm font-normal normal-case" /></label>
        <AdminField label="Selling price (GH₵)" name="price" type="number" required defaultValue={product?.price} />
        <AdminField label="Discounted price (GH₵)" name="sale_price" type="number" defaultValue={product?.sale_price || undefined} />
        <AdminField label="Sizes, comma separated" name="sizes" placeholder="S, M, L, XL" defaultValue={product?.sizes.join(", ")} />
        <AdminField label="Colours, comma separated" name="colours" placeholder="Black, White" defaultValue={product?.colours.join(", ")} onChange={(event) => setVariantColours(event.currentTarget.value.split(",").map((value) => value.trim()).filter(Boolean))} />
        <AdminField label="Stock per combination" name="stock" type="number" defaultValue={product ? Object.values(product.variants)[0] || 0 : 0} />
        <AdminField label="Low-stock threshold" name="low_stock" type="number" defaultValue={product?.low_stock_threshold || 5} />
        <AdminField label="Material" name="material" defaultValue={product?.material} />
        <AdminField label="Specifications" name="specifications" defaultValue={product?.specifications} />
        <AdminField label="Tags, comma separated" name="tags" defaultValue={product?.tags.join(", ")} />
        <label className="text-xs font-bold uppercase tracking-wider">Status<select name="status" defaultValue={product?.status || "draft"} className="mt-2 h-12 w-full border border-[#B8AA96] bg-[#F2EFE7] px-4 text-sm font-normal normal-case"><option value="draft">Draft</option><option value="available">Available</option><option value="out_of_stock">Out of stock</option><option value="unpublished">Unpublished</option></select></label>
        <div className="flex flex-wrap items-center gap-5 text-xs font-bold uppercase"><label><input type="checkbox" name="is_new" defaultChecked={product?.is_new} className="mr-2" />New arrival</label><label><input type="checkbox" name="is_featured" defaultChecked={product?.is_featured} className="mr-2" />Featured</label><label><input type="checkbox" name="is_trending" defaultChecked={product?.is_trending} className="mr-2" />Trending</label><label><input type="checkbox" name="is_sale" defaultChecked={product?.is_sale} className="mr-2" />On sale</label></div>
        <AdminField label="Supplier name" name="supplier_name" defaultValue={product?.supplier_name} />
        <AdminField label="Supplier purchase cost" name="supplier_cost" type="number" defaultValue={product?.supplier_cost || undefined} />
        <label className="lg:col-span-2 text-xs font-bold uppercase tracking-wider">Private supplier notes<textarea name="supplier_notes" defaultValue={product?.supplier_notes || ""} rows={3} className="mt-2 w-full border border-[#B8AA96] px-4 py-3 text-sm font-normal normal-case" /></label>

        <div className="lg:col-span-2">
          <label className="text-xs font-bold uppercase tracking-wider">Product photographs
            <input type="file" multiple accept="image/png,image/jpeg,image/webp" onChange={(event) => upload(event.target.files)} className="mt-2 block h-12 w-full border border-[#B8AA96] px-3 pt-3 text-sm font-normal normal-case" />
          </label>
          <p className="mt-2 text-xs text-[#68735A]">{uploading ? "Uploading..." : "JPG, PNG or WEBP, up to 10MB per image. The first image is the primary image."}</p>
          {images.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {images.map((image, index) => (
                <div key={image} draggable onDragStart={() => setDragIndex(index)} onDragOver={(event) => event.preventDefault()} onDrop={() => { if (dragIndex !== null && dragIndex !== index) moveImage(dragIndex, index); setDragIndex(null); }} className="relative bg-[#B8AA96]">
                  <img src={image} alt={`Product image ${index + 1}`} className="aspect-[4/5] w-full object-cover" />
                  {index === 0 && <span className="absolute left-2 top-2 bg-[#B08D57] px-2 py-1 text-[10px] font-bold uppercase text-[#F2EFE7]">Primary</span>}
                  <div className="flex border-t border-[#F2EFE7]/40 bg-[#151614] text-[#F2EFE7]">
                    {index > 0 && <button type="button" onClick={() => moveImage(index, 0)} className="flex-1 py-2 text-[10px] font-bold uppercase">Make primary</button>}
                    <button type="button" onClick={() => removeImage(index)} className="flex-1 py-2 text-[10px] font-bold uppercase text-red-300">Remove</button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {images.length > 0 && variantColours.length > 0 && (
            <div className="mt-6 border-t border-[#B8AA96] pt-5">
              <p className="text-[10px] font-bold uppercase tracking-[.15em]">Variant imagery</p>
              <p className="mt-1 text-xs text-[#68735A]">Optionally choose the primary gallery image for each colour.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {variantColours.map((colour) => (
                  <label key={colour} className="text-[10px] font-bold uppercase tracking-[.12em]">{colour}
                    <select value={variantImages[colour] || ""} onChange={(event) => { const image = event.currentTarget.value; setVariantImages((current) => ({ ...current, [colour]: image })); }} className="mt-2 h-11 w-full border border-[#B8AA96] bg-[#F2EFE7] px-3 text-xs font-normal normal-case">
                      <option value="">Use primary image</option>
                      {images.map((image, index) => <option key={image} value={image}>Image {index + 1}{index === 0 ? " — Primary" : ""}</option>)}
                    </select>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 lg:col-span-2">
          {product && <button type="button" onClick={onCancel} className="h-12 flex-1 border border-[#B8AA96] text-sm font-bold uppercase">Cancel</button>}
          <button disabled={saving || uploading} className="h-12 flex-1 bg-[#151614] text-sm font-bold uppercase text-[#F2EFE7]">{saving ? "Saving..." : product ? "Update product" : "Save & publish"}</button>
        </div>
      </form>
    </div>
  );
}

function AdminField({ label, name, type = "text", required = false, placeholder, defaultValue, onChange }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string; defaultValue?: string | number; onChange?: React.ChangeEventHandler<HTMLInputElement> }) {
  return <label className="text-xs font-bold uppercase tracking-wider">{label}<input name={name} type={type} required={required} placeholder={placeholder} defaultValue={defaultValue} onChange={onChange} className="mt-2 h-12 w-full border border-[#B8AA96] bg-[#F2EFE7] px-4 text-sm font-normal normal-case outline-none focus:border-[#B08D57]" /></label>;
}

function OrdersTable({ orders, onChange }: { orders: Order[]; onChange: () => void }) {
  async function updateStatus(id: string, status: string) {
    const response = await fetch(`/api/orders/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    if (!response.ok) alert((await response.json()).error);
    onChange();
  }
  return <div><h1 className="text-3xl font-black uppercase">Orders</h1><div className="mt-6 space-y-4">{orders.map((order) => <div key={order.id} className="bg-[#F2EFE7] p-5"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="font-black">{order.id}</p><p className="mt-1 text-sm text-[#68735A]">{order.customer_name}</p></div><div className="flex items-center gap-3"><strong>GH₵ {Number(order.total).toLocaleString("en-GH")}</strong><select value={order.status} onChange={(event) => updateStatus(order.id, event.target.value)} className="h-10 border border-[#B8AA96] bg-[#F2EFE7] px-3 text-sm"><option>Pending</option><option>Confirmed</option><option>Processing</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option></select></div></div></div>)}</div>{orders.length === 0 && <p className="mt-6 bg-[#F2EFE7] p-6 text-sm text-[#68735A]">No orders yet.</p>}</div>;
}
