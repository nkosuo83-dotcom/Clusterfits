import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { verifySessionToken } from "@/lib/auth";
import type { DeliveryRegion, StoreSettings } from "@/types/settings";

const defaultSettings: StoreSettings = {
  delivery_regions: [],
  delivery_policy: "",
  returns_policy: "",
};

function readSettings(): StoreSettings {
  const row = db.prepare("SELECT value FROM store_settings WHERE key='storefront'").get() as { value: string } | undefined;
  return row ? { ...defaultSettings, ...JSON.parse(row.value) as Partial<StoreSettings> } : defaultSettings;
}

export async function GET() {
  return NextResponse.json(readSettings(), { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: NextRequest) {
  if (!verifySessionToken(request.cookies.get("cluster_admin")?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json() as Partial<StoreSettings>;
  if (!Array.isArray(body.delivery_regions) || body.delivery_regions.length > 50) {
    return NextResponse.json({ error: "Add between 0 and 50 delivery regions" }, { status: 400 });
  }

  const regions: DeliveryRegion[] = [];
  const seen = new Set<string>();
  for (const candidate of body.delivery_regions) {
    const name = typeof candidate?.name === "string" ? candidate.name.trim() : "";
    const fee = Number(candidate?.fee);
    const estimatedTime = typeof candidate?.estimated_time === "string" ? candidate.estimated_time.trim() : "";
    const normalized = name.toLocaleLowerCase();
    if (!name || name.length > 100 || seen.has(normalized) || !Number.isFinite(fee) || fee < 0 || fee > 1_000_000 || estimatedTime.length > 100) {
      return NextResponse.json({ error: "Check region names, unique entries and delivery fees" }, { status: 400 });
    }
    seen.add(normalized);
    regions.push({ name, fee, estimated_time: estimatedTime });
  }

  const settings: StoreSettings = {
    delivery_regions: regions,
    delivery_policy: typeof body.delivery_policy === "string" ? body.delivery_policy.slice(0, 10000) : "",
    returns_policy: typeof body.returns_policy === "string" ? body.returns_policy.slice(0, 10000) : "",
  };
  db.prepare(`
    INSERT INTO store_settings (key, value) VALUES ('storefront', ?)
    ON CONFLICT(key) DO UPDATE SET value=excluded.value
  `).run(JSON.stringify(settings));

  return NextResponse.json(settings);
}
