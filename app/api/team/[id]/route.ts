import { NextRequest, NextResponse } from "next/server";
import { updateTeamMember, deleteTeamMember, getAllTeamMembers, logAudit } from "@/lib/db";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token ?? "");
  if (!token || !session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json();
  const member = updateTeamMember(Number(id), {
    name: body.name?.trim(), role: body.role?.trim(),
    type: body.type === "volunteer" ? "volunteer" : "staff",
    avatar_url: body.avatar_url || null, bio: body.bio || null, social_url: body.social_url || null,
  });
  if (!member) return NextResponse.json({ error: "Not found" }, { status: 404 });
  logAudit({ username: session.username ?? "unknown", action: "update", resource: "team", resource_name: member.name, details: member.role });
  return NextResponse.json(member);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token ?? "");
  if (!token || !session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const existing = getAllTeamMembers().find((m) => m.id === Number(id));
  const ok = deleteTeamMember(Number(id));
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  logAudit({ username: session.username ?? "unknown", action: "delete", resource: "team", resource_name: existing?.name ?? `#${id}`, details: null });
  return NextResponse.json({ ok: true });
}
