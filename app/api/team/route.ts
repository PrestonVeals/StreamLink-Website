import { NextRequest, NextResponse } from "next/server";
import { getAllTeamMembers, createTeamMember, logAudit } from "@/lib/db";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function GET() {
  try {
    return NextResponse.json(getAllTeamMembers());
  } catch {
    return NextResponse.json({ error: "Failed to fetch team" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token ?? "");
  if (!token || !session.valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    if (!body.name?.trim() || !body.role?.trim()) {
      return NextResponse.json({ error: "name and role are required" }, { status: 400 });
    }
    const type = body.type === "volunteer" ? "volunteer" : "staff";
    const member = createTeamMember({
      name: body.name.trim(), role: body.role.trim(), type,
      avatar_url: body.avatar_url || null, bio: body.bio || null, social_url: body.social_url || null,
    });
    logAudit({ username: session.username ?? "unknown", action: "create", resource: "team", resource_name: member.name, details: member.role });
    return NextResponse.json(member, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create team member" }, { status: 500 });
  }
}
