import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";
import { getScheduleByStreamerId, createScheduleEntry } from "@/lib/db";
import type { DayOfWeek } from "@/lib/db";

const VALID_DAYS: DayOfWeek[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function getSession(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  return token ? verifySessionToken(token) : { valid: false as const };
}

export async function GET(request: NextRequest) {
  const streamerId = parseInt(request.nextUrl.searchParams.get("streamer_id") ?? "", 10);
  if (isNaN(streamerId)) return NextResponse.json({ error: "streamer_id required" }, { status: 400 });
  return NextResponse.json(getScheduleByStreamerId(streamerId));
}

export async function POST(request: NextRequest) {
  const session = getSession(request);
  if (!session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const { streamer_id, day, start_time, end_time, platforms, timezone, notes } = body ?? {};

    const sid = parseInt(streamer_id, 10);
    if (isNaN(sid) || sid <= 0) return NextResponse.json({ error: "streamer_id required." }, { status: 400 });
    if (!VALID_DAYS.includes(day)) return NextResponse.json({ error: "Invalid day." }, { status: 400 });
    if (!start_time || !end_time) return NextResponse.json({ error: "Start and end time required." }, { status: 400 });
    const platformList: string[] = Array.isArray(platforms) && platforms.length > 0 ? platforms : ["Twitch"];

    const entry = createScheduleEntry({
      streamer_id: sid,
      day: day as DayOfWeek,
      start_time,
      end_time,
      platforms: platformList,
      timezone: timezone?.trim() || "UTC",
      notes: notes?.trim() || null,
    });
    return NextResponse.json(entry, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
