import { NextRequest, NextResponse } from "next/server";
import { verifyTempToken, createSessionToken, SESSION_COOKIE } from "@/lib/auth";
import { getAdminUserByUsername, setUserTotp } from "@/lib/db";
import { verifyToken, hashBackupCode } from "@/lib/totp";

/** POST — confirm TOTP setup with first valid code, then set session cookie */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tempToken, code, secret, backupCodes } = body ?? {};

    if (
      typeof tempToken !== "string" ||
      typeof code !== "string" ||
      typeof secret !== "string"
    ) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const tokenResult = verifyTempToken(tempToken);
    if (!tokenResult.valid) {
      return NextResponse.json({ error: "Token expired. Please log in again." }, { status: 401 });
    }

    const user = getAdminUserByUsername(tokenResult.username);
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 400 });
    }

    if (!verifyToken(secret, code.trim())) {
      return NextResponse.json({ error: "Invalid code. Check your authenticator and try again." }, { status: 401 });
    }

    const hashedCodes = Array.isArray(backupCodes)
      ? (backupCodes as string[]).map(hashBackupCode)
      : [];

    setUserTotp(user.id, secret, hashedCodes);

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
