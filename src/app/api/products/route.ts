import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { verifySessionToken } from "@/lib/auth";
import crypto from "node:crypto";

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

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams.get("search")?.toLowerCase() || "";
  const category = request.nextUrl.searchParams.get("category");
  const status = request.nextUrl.searchParams.get("status");
  const admin = isAdmin(request);
  let rows = db.prepare("SELECT * FROM products ORDER BY created_at DESC").all() as Record<string, unknown>[];
  if (!admin) rows = rows.filter((row) => row.status === "available" || row.status === "out_of_stock");
  if (search) rows = rows.filter((row) => String(row.name).toLowerCase().includes(search));
  if (category && category !== "All") rows = rows.filter((row) => row.category === category);
  if (status) rows = rows.filter((row) => row.status === status);
  const products = rows.map(parseRow);
  if (!admin) {
    for (const product of products) {
      delete product.supplier_name;
      delete product.supplier_cost;
      delete product.supplier_notes;
    }
  }
  return NextResponse.json(products);
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const id = crypto.randomUUID();
  const statement = db.prepare(`
    INSERT INTO products (
      id, name, description, category, specifications, material, tags, price, sale_price,
      sizes, colours, variants, images, variant_images, status, is_new, is_featured, is_trending, is_sale,
      supplier_name, supplier_cost, supplier_notes, low_stock_threshold
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  statement.run(
    id, body.name, body.description || "", body.category || "", body.specifications || "",
    body.material || "", JSON.stringify(body.tags || []), Number(body.price),
    body.sale_price ? Number(body.sale_price) : null, JSON.stringify(body.sizes || []),
    JSON.stringify(body.colours || []), JSON.stringify(body.variants || {}),
    JSON.stringify(body.images || []), JSON.stringify(body.variant_images || {}), body.status || "draft",
    body.is_new ? 1 : 0, body.is_featured ? 1 : 0, body.is_trending ? 1 : 0,
    body.is_sale ? 1 : 0, body.supplier_name || "", body.supplier_cost ? Number(body.supplier_cost) : null,
    body.supplier_notes || "", Number(body.low_stock_threshold || 5),
  );
  return NextResponse.json(parseRow(db.prepare("SELECT * FROM products WHERE id = ?").get(id) as Record<string, unknown>), { status: 201 });
}
