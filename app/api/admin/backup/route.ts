import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";
import { getFullBackup, restoreFromBackup } from "@/lib/db";

function getSession(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  return token ? verifySessionToken(token) : { valid: false as const };
}

export async function GET(request: NextRequest) {
  const session = getSession(request);
  if (!session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "superadmin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const backup = getFullBackup();
  const json = JSON.stringify(backup, null, 2);
  const filename = `streamlink-backup-${new Date().toISOString().slice(0, 10)}.json`;

  return new NextResponse(json, {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

export async function POST(request: NextRequest) {
  const session = getSession(request);
  if (!session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "superadmin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const data = await request.json();
    // Basic sanity check
    if (!data || typeof data !== "object" || !Array.isArray(data.streamers)) {
      return NextResponse.json({ error: "Invalid backup file." }, { status: 400 });
    }
    restoreFromBackup(data);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
