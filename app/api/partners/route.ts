import { NextRequest, NextResponse } from "next/server";
import { getAllPartners, createPartner, logAudit } from "@/lib/db";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function GET() {
  return NextResponse.json(getAllPartners());
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token || !verifySessionToken(token).valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    if (!body.name?.trim()) {
      return NextResponse.json({ error: "name is required" }, { status: 400 });
    }
    const session = verifySessionToken(token ?? "");
    const partner = createPartner({
      name: body.name.trim(),
      description: body.description || null,
      logo_url: body.logo_url || null,
      website_url: body.website_url || null,
    });
    logAudit({ username: session.username ?? "unknown", action: "create", resource: "partner", resource_name: partner.name, details: null });
    return NextResponse.json(partner, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create partner" }, { status: 500 });
  }
}
