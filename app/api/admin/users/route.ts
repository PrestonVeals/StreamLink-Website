import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";
import { getAllAdminUsers, createAdminUser } from "@/lib/db";
import type { AdminRole } from "@/lib/auth";

function getSession(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  return token ? verifySessionToken(token) : { valid: false as const };
}

export async function GET(request: NextRequest) {
  const session = getSession(request);
  if (!session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "superadmin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  return NextResponse.json(getAllAdminUsers());
}

export async function POST(request: NextRequest) {
  const session = getSession(request);
  if (!session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "superadmin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const { username, password, role } = body ?? {};

    if (!username?.trim() || !password?.trim()) {
      return NextResponse.json({ error: "Username and password are required." }, { status: 400 });
    }
    if (role !== "superadmin" && role !== "admin") {
      return NextResponse.json({ error: "Role must be 'superadmin' or 'admin'." }, { status: 400 });
    }

    const existing = getAllAdminUsers().find(u => u.username === username.trim());
    if (existing) {
      return NextResponse.json({ error: "Username already taken." }, { status: 409 });
    }

    const user = createAdminUser(username.trim(), password, role as AdminRole);
    const { ...safeUser } = user as Omit<typeof user, "password_hash"> & { password_hash?: string };
    delete (safeUser as { password_hash?: string }).password_hash;
    return NextResponse.json(safeUser, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
