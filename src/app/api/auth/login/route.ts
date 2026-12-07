import { NextRequest, NextResponse } from "next/server";
import { adminSessionTtlSeconds, createSessionToken, isAdminConfigured, verifyAdmin } from "@/lib/auth";
import db from "@/lib/db";
import crypto from "node:crypto";

export async function POST(request: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json({ error: "Admin authentication is not configured on this server" }, { status: 503 });
  }
  const body = await request.json() as { password?: string };
  const forwardedIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwardedIp || request.headers.get("x-real-ip") || "unknown";
  const ipHash = crypto.createHash("sha256").update(ip).digest("hex");
  const now = Math.floor(Date.now() / 1000);
  const windowSeconds = 15 * 60;
  const maxAttempts = 5;

  db.prepare("DELETE FROM admin_login_attempts WHERE window_started_at < ? AND locked_until < ?")
    .run(now - 24 * 60 * 60, now);
  const attempt = db.prepare("SELECT attempts, window_started_at, locked_until FROM admin_login_attempts WHERE ip_hash=?")
    .get(ipHash) as { attempts: number; window_started_at: number; locked_until: number } | undefined;
  if (attempt && attempt.locked_until > now) {
    return NextResponse.json({ error: "Too many sign-in attempts. Try again later." }, {
      status: 429,
      headers: { "Retry-After": String(attempt.locked_until - now) },
    });
  }

  if (!verifyAdmin(body.password || "")) {
    const inWindow = Boolean(attempt && now - attempt.window_started_at < windowSeconds);
    const attempts = inWindow ? attempt!.attempts + 1 : 1;
    const lockedUntil = attempts >= maxAttempts ? now + windowSeconds : 0;
    db.prepare(`
      INSERT INTO admin_login_attempts (ip_hash, attempts, window_started_at, locked_until) VALUES (?, ?, ?, ?)
      ON CONFLICT(ip_hash) DO UPDATE SET attempts=excluded.attempts,
        window_started_at=excluded.window_started_at, locked_until=excluded.locked_until
    `).run(ipHash, attempts, inWindow ? attempt!.window_started_at : now, lockedUntil);
    if (lockedUntil) {
      return NextResponse.json({ error: "Too many sign-in attempts. Try again later." }, {
        status: 429,
        headers: { "Retry-After": String(windowSeconds) },
      });
    }
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }
  db.prepare("DELETE FROM admin_login_attempts WHERE ip_hash=?").run(ipHash);
  const response = NextResponse.json({ success: true });
  response.cookies.set("cluster_admin", createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: adminSessionTtlSeconds,
  });
  return response;
}
