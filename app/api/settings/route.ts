import { NextRequest, NextResponse } from "next/server";
import { getSetting, setSettings, SETTINGS_KEYS, logAudit } from "@/lib/db";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function GET() {
  const result: Record<string, string> = {};
  for (const key of SETTINGS_KEYS) {
    result[key] = getSetting(key) ?? "";
  }
  return NextResponse.json(result);
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token ?? "");
  if (!token || !session.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const allowed = new Set<string>(SETTINGS_KEYS);
    const updates: Record<string, string> = {};
    for (const key of Object.keys(body)) {
      if (allowed.has(key) && typeof body[key] === "string") {
        updates[key] = body[key];
      }
    }
    setSettings(updates as Parameters<typeof setSettings>[0]);
    logAudit({ username: session.username ?? "unknown", action: "update", resource: "settings", resource_name: "Site Settings", details: Object.keys(updates).join(", ") || null });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
