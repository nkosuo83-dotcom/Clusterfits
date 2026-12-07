import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { verifySessionToken } from "@/lib/auth";

function isAdmin(request: NextRequest) {
  return verifySessionToken(request.cookies.get("cluster_admin")?.value);
}

function parseRow(row: Record<string, unknown>): Record<string, unknown> {
  return {
    ...row,
    tags: JSON.parse(String(row.tags || "[]")),
    sizes: JSON.parse(String(row.sizes || "[]")),
    colours: JSON.parse(String(row.colours || "[]")),
    variants: JSON.parse(String(row.variants || "{}")),
    images: JSON.parse(String(row.images || "[]")),
    variant_images: JSON.parse(String(row.variant_images || "{}")),
    is_new: Boolean(row.is_new),
    is_featured: Boolean(row.is_featured),
    is_trending: Boolean(row.is_trending),
    is_sale: Boolean(row.is_sale),
  };
}

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  if (row.status !== "available" && row.status !== "out_of_stock") return NextResponse.json({ error: "Product not available" }, { status: 404 });
  const product = parseRow(row);
  if (!verifySessionToken(request.cookies.get("cluster_admin")?.value)) {
    delete product.supplier_name;
    delete product.supplier_cost;
    delete product.supplier_notes;
  }
  return NextResponse.json(product);
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const body = await request.json();
  db.prepare(`
    UPDATE products SET name=?, description=?, category=?, specifications=?, material=?, tags=?,
    price=?, sale_price=?, sizes=?, colours=?, variants=?, images=?, variant_images=?, status=?, is_new=?, is_featured=?,
    is_trending=?, is_sale=?, supplier_name=?, supplier_cost=?, supplier_notes=?, low_stock_threshold=?,
    updated_at=CURRENT_TIMESTAMP WHERE id=?
  `).run(
    body.name, body.description || "", body.category || "", body.specifications || "", body.material || "",
    JSON.stringify(body.tags || []), Number(body.price), body.sale_price ? Number(body.sale_price) : null,
    JSON.stringify(body.sizes || []), JSON.stringify(body.colours || []),
    JSON.stringify(body.variants || {}), JSON.stringify(body.images || []),
    JSON.stringify(body.variant_images || {}), body.status || "draft",
    body.is_new ? 1 : 0, body.is_featured ? 1 : 0, body.is_trending ? 1 : 0, body.is_sale ? 1 : 0,
    body.supplier_name || "", body.supplier_cost ? Number(body.supplier_cost) : null,
    body.supplier_notes || "", Number(body.low_stock_threshold || 5), id,
  );
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as Record<string, unknown>;
  return NextResponse.json(parseRow(row));
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  db.prepare("DELETE FROM products WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
