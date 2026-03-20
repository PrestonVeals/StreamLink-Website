import { NextRequest, NextResponse } from "next/server";
import { updateSponsor, deleteSponsor, getAllSponsors, logAudit } from "@/lib/db";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token || !verifySessionToken(token).valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id: rawId } = await params;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const body = await request.json();
  const updated = updateSponsor(id, {
    name: body.name?.trim() || undefined,
    description: body.description !== undefined ? body.description?.trim() || null : undefined,
    logo_url: body.logo_url !== undefined ? body.logo_url || null : undefined,
    website_url: body.website_url !== undefined ? body.website_url || null : undefined,
    tier: ["gold", "silver", "bronze"].includes(body.tier) ? body.tier : undefined,
  });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  logAudit({ username: verifySessionToken(token ?? "").username ?? "unknown", action: "update", resource: "sponsor", resource_name: updated.name, details: `${updated.tier} tier` });
  return NextResponse.json(updated);
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token ?? "");
  if (!token || !session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id: rawId } = await params;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  const existing = getAllSponsors().find((s) => s.id === id);
  const deleted = deleteSponsor(id);
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
  logAudit({ username: session.username ?? "unknown", action: "delete", resource: "sponsor", resource_name: existing?.name ?? `#${id}`, details: null });
  return NextResponse.json({ success: true });
}
