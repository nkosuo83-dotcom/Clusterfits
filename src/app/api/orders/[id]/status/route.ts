import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { verifySessionToken } from "@/lib/auth";

function isAdmin(request: NextRequest) {
  return verifySessionToken(request.cookies.get("cluster_admin")?.value);
}

type OrderLine = { productId: string; size: string; colour: string; quantity: number };

function updateProductStock(productId: string, variants: Record<string, number>) {
  const remainingStock = Object.values(variants).reduce((sum, quantity) => sum + quantity, 0);
  db.prepare(`
    UPDATE products SET variants=?,
      status=CASE
        WHEN ?=0 THEN 'out_of_stock'
        WHEN status='out_of_stock' THEN 'available'
        ELSE status
      END,
      updated_at=CURRENT_TIMESTAMP
    WHERE id=?
  `).run(JSON.stringify(variants), remainingStock, productId);
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const { status } = await request.json() as { status?: string };
  const allowed = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"];
  if (!allowed.includes(status || "")) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  const oldStatus = String(order.status);
  const wasReserved = Boolean(order.stock_reserved);
  if (status === "Cancelled" && ["Shipped", "Delivered"].includes(oldStatus)) {
    return NextResponse.json({ error: "Shipped or delivered orders need to be handled through the returns process." }, { status: 409 });
  }
  const items = JSON.parse(String(order.items)) as OrderLine[];

  const transaction = db.transaction(() => {
    if (status === "Cancelled" && wasReserved) {
      for (const item of items) {
        const product = db.prepare("SELECT variants FROM products WHERE id = ?").get(item.productId) as { variants: string } | undefined;
        if (!product) continue;
        const variants = JSON.parse(product.variants) as Record<string, number>;
        const key = `${item.size}|${item.colour}`;
        variants[key] = (variants[key] ?? 0) + item.quantity;
        updateProductStock(item.productId, variants);
      }
      db.prepare("UPDATE orders SET status=?, stock_reserved=0 WHERE id=?").run(status, id);
    } else if (status !== "Cancelled" && !wasReserved) {
      for (const item of items) {
        const product = db.prepare("SELECT variants, status FROM products WHERE id = ?").get(item.productId) as { variants: string; status: string } | undefined;
        if (!product || product.status === "unpublished") throw new Error("A product in this order is no longer available.");
        const variants = JSON.parse(product.variants) as Record<string, number>;
        const key = `${item.size}|${item.colour}`;
        if ((variants[key] ?? 0) < item.quantity) throw new Error(`Insufficient stock for ${item.size} / ${item.colour}`);
        variants[key] -= item.quantity;
        updateProductStock(item.productId, variants);
      }
      db.prepare("UPDATE orders SET status=?, stock_reserved=1 WHERE id=?").run(status, id);
    } else {
      db.prepare("UPDATE orders SET status=? WHERE id=?").run(status, id);
    }
    db.prepare("INSERT INTO order_status_history (order_id, status) VALUES (?, ?)").run(id, status);
  });

  try {
    transaction();
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update order" }, { status: 409 });
  }
  return NextResponse.json({ success: true });
}
