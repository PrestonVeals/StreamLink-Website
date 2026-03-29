import { NextRequest, NextResponse } from "next/server";
import { getAllStreamers, createStreamer, logAudit } from "@/lib/db";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function GET() {
  try {
    const streamers = getAllStreamers();
    return NextResponse.json(streamers);
  } catch (error) {
    console.error("GET /api/streamers error:", error);
    return NextResponse.json({ error: "Failed to fetch streamers" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token ?? "");
  if (!token || !session.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();

    if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
      return NextResponse.json({ error: "name is required" }, { status: 400 });
    }

    const streamer = createStreamer({
      name: body.name.trim(),
      avatar_url: body.avatar_url || null,
      description: body.description || null,
      twitch_url: body.twitch_url || null,
      kick_url: body.kick_url || null,
      youtube_url: body.youtube_url || null,
      twitter_url: body.twitter_url || null,
      facebook_url: body.facebook_url || null,
      instagram_url: body.instagram_url || null,
      tiktok_url: body.tiktok_url || null,
      tags: body.tags ? JSON.stringify(body.tags) : null,
    });

    logAudit({ username: session.username ?? "unknown", action: "create", resource: "streamer", resource_name: streamer.name, details: null });

    return NextResponse.json(streamer, { status: 201 });
  } catch (error) {
    console.error("POST /api/streamers error:", error);
    return NextResponse.json({ error: "Failed to create streamer" }, { status: 500 });
  }
}
