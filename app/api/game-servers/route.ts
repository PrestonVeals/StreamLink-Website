import { NextRequest, NextResponse } from "next/server";
import { getAllGameServers, createGameServer, logAudit } from "@/lib/db";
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

export async function GET() {
  try {
    return NextResponse.json(getAllGameServers());
  } catch {
    return NextResponse.json({ error: "Failed to fetch game servers" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { name, ip, port, game_type, description, status } = body;
    if (!name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    if (!ip?.trim())   return NextResponse.json({ error: "IP is required" }, { status: 400 });
    if (!port)         return NextResponse.json({ error: "Port is required" }, { status: 400 });
    if (!game_type?.trim()) return NextResponse.json({ error: "Game type is required" }, { status: 400 });

    const server = createGameServer({
      name: name.trim(),
      ip: ip.trim(),
      port: Number(port),
      game_type: game_type.trim(),
      description: description?.trim() || null,
      status: status || "online",
    });

    logAudit({ username: session.username ?? "unknown", action: "create", resource: "game_server", resource_name: server.name, details: null });

    return NextResponse.json(server, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create game server" }, { status: 500 });
  }
}
