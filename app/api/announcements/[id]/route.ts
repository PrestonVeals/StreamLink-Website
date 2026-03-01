import { NextRequest, NextResponse } from "next/server";
import { updateAnnouncement, deleteAnnouncement, getAllAnnouncements, logAudit } from "@/lib/db";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token ?? "");
  if (!token || !session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json();
  const updated = updateAnnouncement(Number(id), body);
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  logAudit({ username: session.username ?? "unknown", action: "update", resource: "announcement", resource_name: updated.title, details: updated.active ? "set live" : "set hidden" });
  return NextResponse.json(updated);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token ?? "");
  if (!token || !session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const existing = getAllAnnouncements().find((a) => a.id === Number(id));
  const ok = deleteAnnouncement(Number(id));
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  logAudit({ username: session.username ?? "unknown", action: "delete", resource: "announcement", resource_name: existing?.title ?? `#${id}`, details: null });
  return NextResponse.json({ ok: true });
}
