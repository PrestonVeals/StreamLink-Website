import { NextRequest, NextResponse } from "next/server";
import { getGameServerById, updateGameServer, deleteGameServer, logAudit } from "@/lib/db";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

function getSession() {
  const cookieStore = cookies();
  // @ts-expect-error — cookies() is sync in route handlers
  const token = cookieStore.get?.(SESSION_COOKIE)?.value ?? (cookieStore as Awaited<typeof cookieStore>).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const s = verifySessionToken(token);
  return s.valid ? s : null;
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const numId = Number(id);
  if (!getGameServerById(numId)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    const body = await req.json();
    const { name, ip, port, game_type, description, status } = body;
    const updated = updateGameServer(numId, {
      ...(name !== undefined && { name: name.trim() }),
      ...(ip !== undefined && { ip: ip.trim() }),
      ...(port !== undefined && { port: Number(port) }),
      ...(game_type !== undefined && { game_type: game_type.trim() }),
      ...(description !== undefined && { description: description?.trim() || null }),
      ...(status !== undefined && { status }),
    });
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    logAudit({ username: session.username ?? "unknown", action: "update", resource: "game_server", resource_name: updated.name, details: null });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to update game server" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const numId = Number(id);
  const server = getGameServerById(numId);
  if (!server) return NextResponse.json({ error: "Not found" }, { status: 404 });

  deleteGameServer(numId);
  logAudit({ username: session.username ?? "unknown", action: "delete", resource: "game_server", resource_name: server.name, details: null });

  return NextResponse.json({ ok: true });
}
