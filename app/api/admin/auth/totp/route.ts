import { NextRequest, NextResponse } from "next/server";
import { verifyTempToken, createSessionToken, SESSION_COOKIE } from "@/lib/auth";
import { getAdminUserByUsername, consumeBackupCode } from "@/lib/db";
import { verifyToken, verifyBackupCode } from "@/lib/totp";

// In-memory rate limit: max 5 attempts per tempToken
const attemptMap = new Map<string, number>();
setInterval(() => attemptMap.clear(), 10 * 60 * 1000).unref?.();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tempToken, code, backupCode } = body ?? {};

    if (typeof tempToken !== "string") {
      return NextResponse.json({ error: "Missing token" }, { status: 400 });
    }

    // Rate limit check
    const attempts = attemptMap.get(tempToken) ?? 0;
    if (attempts >= 5) {
      return NextResponse.json(
        { error: "Too many attempts. Please log in again.", rateLimited: true },
        { status: 429 }
      );
    }

    const tokenResult = verifyTempToken(tempToken);
    if (!tokenResult.valid) {
      return NextResponse.json({ error: "Token expired. Please log in again." }, { status: 401 });
    }

    const user = getAdminUserByUsername(tokenResult.username);
    if (!user || !user.totp_enabled || !user.totp_secret) {
      return NextResponse.json({ error: "2FA not configured." }, { status: 400 });
    }

    let success = false;

    if (typeof backupCode === "string" && backupCode.trim()) {
      const idx = verifyBackupCode(backupCode.trim(), user.backup_codes);
      if (idx !== null) {
        consumeBackupCode(user.id, idx);
        success = true;
      }
    } else if (typeof code === "string") {
      success = verifyToken(user.totp_secret, code.trim());
    }

    if (!success) {
      const newAttempts = attempts + 1;
      attemptMap.set(tempToken, newAttempts);
      const remaining = 5 - newAttempts;
      return NextResponse.json({ error: "Invalid code.", remaining }, { status: 401 });
    }

    attemptMap.delete(tempToken);

    const sessionToken = createSessionToken(user.username, user.role);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
