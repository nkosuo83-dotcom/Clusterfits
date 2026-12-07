import { NextRequest, NextResponse } from "next/server";
import { isAdminConfigured, verifySessionToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const authenticated = verifySessionToken(request.cookies.get("cluster_admin")?.value);
  return NextResponse.json({ authenticated, configured: isAdminConfigured() });
}
