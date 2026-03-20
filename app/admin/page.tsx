import { cookies } from "next/headers";
import AdminClient from "./AdminClient";
import {
  getAllStreamers, getAllPartners, getAllSponsors, getAllTeamMembers,
  getAllAnnouncements, getAuditLog, getSetting, SETTINGS_KEYS,
  getAllAdminUsers, getAllGameServers,
} from "@/lib/db";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";
import type { Streamer, Partner, Sponsor, TeamMember, Announcement, AuditEntry, GameServer } from "@/lib/db";
import type { AdminRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  let streamers: Streamer[] = [];
  let partners: Partner[] = [];
  let sponsors: Sponsor[] = [];
  let team: TeamMember[] = [];
  let announcements: Announcement[] = [];
  let auditLog: AuditEntry[] = [];
  let settings: Record<string, string> = {};
  let adminUsers: { id: number; username: string; role: AdminRole; created_at: string; totp_enabled: boolean }[] = [];
  let gameServers: GameServer[] = [];

  try {
    streamers     = getAllStreamers();
    partners      = getAllPartners();
    sponsors      = getAllSponsors();
    team          = getAllTeamMembers();
    announcements = getAllAnnouncements();
    auditLog      = getAuditLog();
    gameServers   = getAllGameServers();
    settings      = Object.fromEntries(SETTINGS_KEYS.map((key) => [key, getSetting(key) ?? ""]));

    // Fetch admin users only if requester is superadmin
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (token) {
      const session = verifySessionToken(token);
      if (session.valid && session.role === "superadmin") {
        adminUsers = getAllAdminUsers();
      }
    }
  } catch {
    // DB not yet initialised — use empty defaults
  }

  return (
    <AdminClient
      initialStreamers={streamers}
      initialPartners={partners}
      initialSponsors={sponsors}
      initialTeam={team}
      initialAnnouncements={announcements}
      initialAuditLog={auditLog}
      initialSettings={settings}
      initialAdminUsers={adminUsers}
      initialGameServers={gameServers}
    />
  );
}
