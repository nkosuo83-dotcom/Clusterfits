import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { verifySessionToken } from "@/lib/auth";
import crypto from "node:crypto";
import type { DeliveryRegion, StoreSettings } from "@/types/settings";

type OrderItemInput = {
  productId: string;
  size?: string;
  colour?: string;
  quantity: number;
};

function isAdmin(request: NextRequest) {
  return verifySessionToken(request.cookies.get("cluster_admin")?.value);
}

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all() as Record<string, unknown>[];
  return NextResponse.json(rows.map((row) => ({ ...row, items: JSON.parse(String(row.items)) })));
}

export async function POST(request: NextRequest) {
  const body = await request.json() as {
    customer_name?: unknown;
    phone?: unknown;
    whatsapp?: unknown;
    email?: unknown;
    region?: unknown;
    city?: unknown;
    address?: unknown;
    delivery_location?: unknown;
    instructions?: unknown;
    notes?: unknown;
    items?: OrderItemInput[];
  };
  if (
    typeof body.customer_name !== "string" || !body.customer_name.trim() ||
    typeof body.phone !== "string" || !body.phone.trim() ||
    typeof body.region !== "string" || !body.region.trim() ||
    typeof body.city !== "string" || !body.city.trim() ||
    typeof body.address !== "string" || !body.address.trim() ||
    !Array.isArray(body.items) || body.items.length === 0 || body.items.length > 50
  ) {
    return NextResponse.json({ error: "Complete the required customer and delivery details" }, { status: 400 });
  }

  const customerName = body.customer_name.trim();
  const phone = body.phone.trim();
  const city = body.city.trim();
  const address = body.address.trim();
  const regionName = body.region;
  const settingsRow = db.prepare("SELECT value FROM store_settings WHERE key='storefront'").get() as { value: string } | undefined;
  const settings = settingsRow ? JSON.parse(settingsRow.value) as StoreSettings : { delivery_regions: [] };
  const deliveryRegion = settings.delivery_regions.find((region: DeliveryRegion) => region.name === regionName);
  if (!deliveryRegion) {
    return NextResponse.json({ error: "Delivery fees are not configured for this region yet. Please contact the store." }, { status: 409 });
  }

  const orderId = `CF-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
  const deliveryFee = deliveryRegion.fee;
  let subtotal = 0;
  let savedItems: Array<OrderItemInput & { name: string; image: string; price: number }> = [];
  const transaction = db.transaction(() => {
    savedItems = body.items!.map((item) => {
      if (
        typeof item.productId !== "string" || !item.productId ||
        !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 50
      ) {
        throw new Error("An order item has invalid product or quantity details.");
      }

      const product = db.prepare(`
        SELECT id, name, price, sale_price, images, variant_images, variants, status
        FROM products WHERE id=?
      `).get(item.productId) as {
        id: string;
        name: string;
        price: number;
        sale_price: number | null;
        images: string;
        variant_images: string;
        variants: string;
        status: string;
      } | undefined;
      if (!product || product.status !== "available") throw new Error("A product in your bag is no longer available.");

      const size = item.size || "One Size";
      const colour = item.colour || "Default";
      const variantKey = `${size}|${colour}`;
      const variants = JSON.parse(product.variants) as Record<string, number>;
      const availableStock = variants[variantKey] ?? 0;
      if (availableStock < item.quantity) {
        throw new Error(`${product.name} (${size} / ${colour}) no longer has enough stock.`);
      }

      variants[variantKey] = availableStock - item.quantity;
      const remainingStock = Object.values(variants).reduce((sum, quantity) => sum + quantity, 0);
      db.prepare(`
        UPDATE products SET variants=?,
          status=CASE WHEN ?=0 THEN 'out_of_stock' ELSE status END,
          updated_at=CURRENT_TIMESTAMP WHERE id=?
      `).run(JSON.stringify(variants), remainingStock, product.id);

      const price = product.sale_price || product.price;
      subtotal += price * item.quantity;
      const images = JSON.parse(product.images) as string[];
      const variantImages = JSON.parse(product.variant_images) as Record<string, string>;
      return {
        productId: product.id,
        name: product.name,
        image: variantImages[colour] || images[0] || "",
        size,
        colour,
        quantity: item.quantity,
        price,
      };
    });

    db.prepare(`
      INSERT INTO orders (
        id, customer_name, phone, whatsapp, email, region, city, delivery_location, address,
        instructions, notes, items, subtotal, delivery_fee, total, status, stock_reserved
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 1)
    `).run(
      orderId, customerName, phone, String(body.whatsapp || "").slice(0, 100),
      String(body.email || "").slice(0, 254), regionName, city,
      String(body.delivery_location || "").slice(0, 200), address.slice(0, 2000),
      String(body.instructions || "").slice(0, 2000), String(body.notes || "").slice(0, 2000),
      JSON.stringify(savedItems), subtotal, deliveryFee, subtotal + deliveryFee,
    );
    db.prepare("INSERT INTO order_status_history (order_id, status) VALUES (?, 'Pending')").run(orderId);
  });

  try {
    transaction();
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to submit your order" }, { status: 409 });
  }

  return NextResponse.json({
    id: orderId,
    items: savedItems,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
  }, { status: 201 });
}
