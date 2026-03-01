import { NextRequest, NextResponse } from "next/server";
import { validateAdminCredentials } from "@/lib/db";
import { createTempToken, SESSION_COOKIE } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body ?? {};

    if (typeof username !== "string" || typeof password !== "string") {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const user = validateAdminCredentials(username, password);
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const tempToken = createTempToken(user.username);

    if (user.totp_enabled) {
      return NextResponse.json({ requiresTotp: true, tempToken });
    } else {
      return NextResponse.json({ requiresSetup: true, tempToken });
    }
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return response;
}
