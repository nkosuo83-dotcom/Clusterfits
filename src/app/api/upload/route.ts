import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export async function POST(request: NextRequest) {
  if (!verifySessionToken(request.cookies.get("cluster_admin")?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof Blob)) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return NextResponse.json({ error: "Only JPG, PNG and WEBP images are allowed" }, { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "File exceeds 10MB" }, { status: 413 });

  const extension = file.type.includes("png") ? "png" : file.type.includes("webp") ? "webp" : "jpg";
  const uploadDirectory = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(uploadDirectory, { recursive: true });
  const filename = `${crypto.randomUUID()}.${extension}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(uploadDirectory, filename), bytes);
  return NextResponse.json({ url: `/uploads/${filename}` });
}
