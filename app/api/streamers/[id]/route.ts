import { NextRequest, NextResponse } from "next/server";
import { getStreamerById, updateStreamer, deleteStreamer, deleteScheduleEntriesByStreamerId, logAudit } from "@/lib/db";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const { id: rawId } = await params;
    const id = parseInt(rawId, 10);
    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }
    const streamer = getStreamerById(id);
    if (!streamer) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(streamer);
  } catch (error) {
    console.error("GET /api/streamers/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch streamer" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token ?? "");
  if (!token || !session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id: rawId } = await params;
    const id = parseInt(rawId, 10);
    if (isNaN(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const body = await request.json();
    const updated = updateStreamer(id, {
      name: body.name?.trim() || undefined,
      avatar_url: body.avatar_url !== undefined ? body.avatar_url || null : undefined,
      description: body.description !== undefined ? body.description || null : undefined,
      twitch_url: body.twitch_url !== undefined ? body.twitch_url || null : undefined,
      kick_url: body.kick_url !== undefined ? body.kick_url || null : undefined,
      youtube_url: body.youtube_url !== undefined ? body.youtube_url || null : undefined,
      twitter_url: body.twitter_url !== undefined ? body.twitter_url || null : undefined,
      facebook_url: body.facebook_url !== undefined ? body.facebook_url || null : undefined,
      instagram_url: body.instagram_url !== undefined ? body.instagram_url || null : undefined,
      tiktok_url: body.tiktok_url !== undefined ? body.tiktok_url || null : undefined,
      tags: body.tags !== undefined ? (Array.isArray(body.tags) ? JSON.stringify(body.tags) : body.tags || null) : undefined,
      featured: body.featured !== undefined ? Boolean(body.featured) : undefined,
    });
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    logAudit({ username: session.username ?? "unknown", action: "update", resource: "streamer", resource_name: updated.name, details: null });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/streamers/[id] error:", error);
    return NextResponse.json({ error: "Failed to update streamer" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token ?? "");
  if (!token || !session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id: rawId } = await params;
    const id = parseInt(rawId, 10);
    if (isNaN(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const existing = getStreamerById(id);
    const deleted = deleteStreamer(id);
    if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
    deleteScheduleEntriesByStreamerId(id);
    logAudit({ username: session.username ?? "unknown", action: "delete", resource: "streamer", resource_name: existing?.name ?? `#${id}`, details: null });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/streamers/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete streamer" }, { status: 500 });
  }
}
