import { NextRequest, NextResponse } from "next/server";
import { getAllSponsors, createSponsor, logAudit } from "@/lib/db";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function GET() {
  return NextResponse.json(getAllSponsors());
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
    const tier = ["gold", "silver", "bronze"].includes(body.tier) ? body.tier : "bronze";
    const session = verifySessionToken(token ?? "");
    const sponsor = createSponsor({ name: body.name.trim(), description: body.description?.trim() || null, logo_url: body.logo_url || null, website_url: body.website_url || null, tier });
    logAudit({ username: session.username ?? "unknown", action: "create", resource: "sponsor", resource_name: sponsor.name, details: `${tier} tier` });
    return NextResponse.json(sponsor, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create sponsor" }, { status: 500 });
  }
}
