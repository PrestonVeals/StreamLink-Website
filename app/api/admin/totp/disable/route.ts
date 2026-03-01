import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";
import { getAdminUserByUsername, resetUserTotp } from "@/lib/db";

/** POST — superadmin resets 2FA for another user (forces setup wizard on next login) */
export async function POST(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get(SESSION_COOKIE)?.value;
    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const session = verifySessionToken(sessionToken);
    if (!session.valid || session.role !== "superadmin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { username } = body ?? {};

    if (typeof username !== "string") {
      return NextResponse.json({ error: "Username required" }, { status: 400 });
    }

    if (username === session.username) {
      return NextResponse.json(
        { error: "Cannot reset your own 2FA via the panel." },
        { status: 400 }
      );
    }

    const user = getAdminUserByUsername(username);
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    resetUserTotp(user.id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
