import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";
import { updateAdminUser, deleteAdminUser, countSuperadmins, getAllAdminUsers } from "@/lib/db";
import type { AdminRole } from "@/lib/auth";

function getSession(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  return token ? verifySessionToken(token) : { valid: false as const };
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = getSession(request);
  if (!session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "superadmin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  try {
    const body = await request.json();
    const updates: { password?: string; role?: AdminRole } = {};
    if (body.password?.trim()) updates.password = body.password;
    if (body.role === "superadmin" || body.role === "admin") updates.role = body.role;

    const ok = updateAdminUser(numId, updates);
    if (!ok) return NextResponse.json({ error: "User not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = getSession(request);
  if (!session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "superadmin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  // Prevent deleting the last superadmin
  const user = getAllAdminUsers().find(u => u.id === numId);
  if (user?.role === "superadmin" && countSuperadmins() <= 1) {
    return NextResponse.json({ error: "Cannot delete the last superadmin." }, { status: 409 });
  }

  const ok = deleteAdminUser(numId);
  if (!ok) return NextResponse.json({ error: "User not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
