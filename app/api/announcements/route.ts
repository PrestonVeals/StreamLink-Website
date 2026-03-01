import { NextRequest, NextResponse } from "next/server";
import { getAllAnnouncements, createAnnouncement, logAudit } from "@/lib/db";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function GET() {
  return NextResponse.json(getAllAnnouncements());
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token ?? "");
  if (!token || !session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { title, body, type, active, show_from, show_until } = await request.json();
  if (!title?.trim() || !body?.trim()) return NextResponse.json({ error: "Title and body are required." }, { status: 400 });
  const announcement = createAnnouncement({
    title: title.trim(), body: body.trim(), type: type ?? "info", active: active ?? true,
    show_from: show_from ?? null, show_until: show_until ?? null,
  });
  logAudit({ username: session.username ?? "unknown", action: "create", resource: "announcement", resource_name: announcement.title, details: type ?? "info" });
  return NextResponse.json(announcement, { status: 201 });
}
