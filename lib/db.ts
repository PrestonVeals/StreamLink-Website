import { LowSync, JSONFileSync } from "lowdb";
import path from "path";
import fs from "fs";
import { hashPassword, verifyPassword, parseAdminUsersEnv } from "./auth";
import type { AdminRole } from "./auth";

export interface Streamer {
  id: number;
  name: string;
  avatar_url: string | null;
  description: string | null;
  twitch_url: string | null;
  kick_url: string | null;
  youtube_url: string | null;
  twitter_url: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  tiktok_url: string | null;
  tags: string | null;
  featured: boolean;
  created_at: string;
  sort_order: number;
}

export interface StreamerInput {
  name: string;
  avatar_url?: string | null;
  description?: string | null;
  twitch_url?: string | null;
  kick_url?: string | null;
  youtube_url?: string | null;
  twitter_url?: string | null;
  facebook_url?: string | null;
  instagram_url?: string | null;
  tiktok_url?: string | null;
  tags?: string | null;
  featured?: boolean;
}

export interface Partner {
  id: number;
  name: string;
  description: string | null;
  logo_url: string | null;
  website_url: string | null;
  created_at: string;
}

export type SponsorTier = "gold" | "silver" | "bronze";

export interface Sponsor {
  id: number;
  name: string;
  description: string | null;
  logo_url: string | null;
  website_url: string | null;
  tier: SponsorTier;
  created_at: string;
}

export type GameServerStatus = "online" | "offline" | "maintenance" | "restarting";

export interface GameServer {
  id: number;
  name: string;
  ip: string;
  port: number;
  game_type: string;
  description: string | null;
  status: GameServerStatus;
  sort_order: number;
  created_at: string;
}

export type AuditAction = "create" | "update" | "delete";
export type AuditResource = "streamer" | "team" | "partner" | "sponsor" | "announcement" | "settings" | "admin_user" | "schedule" | "game_server";

export interface AuditEntry {
  id: number;
  timestamp: string;
  username: string;
  action: AuditAction;
  resource: AuditResource;
  resource_name: string;
  details: string | null;
}

export type AnnouncementType = "info" | "update" | "event";

export interface Announcement {
  id: number;
  title: string;
  body: string;
  type: AnnouncementType;
  active: boolean;
  show_from: string | null;
  show_until: string | null;
  created_at: string;
}

export type TeamMemberType = "staff" | "volunteer";

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  type: TeamMemberType;
  avatar_url: string | null;
  bio: string | null;
  social_url: string | null;
  sort_order: number;
  created_at: string;
}

export interface AdminUser {
  id: number;
  username: string;
  password_hash: string;
  role: AdminRole;
  created_at: string;
  totp_secret: string | null;
  totp_enabled: boolean;
  backup_codes: string[];
}

export type DayOfWeek = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";

export interface ScheduleEntry {
  id: number;
  streamer_id: number;
  day: DayOfWeek;
  start_time: string;  // HH:MM
  end_time: string;    // HH:MM
  platforms: string[];
  timezone: string;
  notes: string | null;
  sort_order: number;
  created_at: string;
}

interface DbData {
  streamers: Streamer[];
  partners: Partner[];
  sponsors: Sponsor[];
  team: TeamMember[];
  announcements: Announcement[];
  auditLog: AuditEntry[];
  adminUsers: AdminUser[];
  schedule: ScheduleEntry[];
  gameServers: GameServer[];
  nextId: number;
  nextPartnerId: number;
  nextSponsorId: number;
  nextTeamId: number;
  nextAnnouncementId: number;
  nextAuditId: number;
  nextAdminUserId: number;
  nextScheduleId: number;
  nextGameServerId: number;
  settings: Record<string, string>;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "streamlink.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let dbInstance: LowSync<DbData> | null = null;

function getDb(): LowSync<DbData> & { data: DbData } {
  if (!dbInstance) {
    const adapter = new JSONFileSync<DbData>(DB_PATH);
    dbInstance = new LowSync<DbData>(adapter);
    dbInstance.read();
    if (!dbInstance.data) {
      // Fresh DB — seed admin users from env
      const envUsers = parseAdminUsersEnv();
      const adminUsers: AdminUser[] = envUsers.map((u, i) => ({
        id: i + 1,
        username: u.username,
        password_hash: hashPassword(u.password),
        role: i === 0 ? "superadmin" : "admin",
        created_at: new Date().toISOString(),
        totp_secret: null,
        totp_enabled: false,
        backup_codes: [],
      }));
      dbInstance.data = {
        streamers: [], partners: [], sponsors: [], team: [], announcements: [], auditLog: [],
        adminUsers, schedule: [], gameServers: [],
        nextId: 1, nextPartnerId: 1, nextSponsorId: 1, nextTeamId: 1,
        nextAnnouncementId: 1, nextAuditId: 1,
        nextAdminUserId: adminUsers.length + 1,
        nextScheduleId: 1, nextGameServerId: 1,
        settings: {},
      };
      dbInstance.write();
    } else {
      // Migrations for existing data
      let dirty = false;
      if (!dbInstance.data.settings)                        { dbInstance.data.settings = {}; dirty = true; }
      if (!dbInstance.data.partners)                        { dbInstance.data.partners = []; dirty = true; }
      if (!dbInstance.data.sponsors)                        { dbInstance.data.sponsors = []; dirty = true; }
      if (dbInstance.data.nextPartnerId === undefined)      { dbInstance.data.nextPartnerId = 1; dirty = true; }
      if (dbInstance.data.nextSponsorId === undefined)      { dbInstance.data.nextSponsorId = 1; dirty = true; }
      if (!dbInstance.data.team)                            { dbInstance.data.team = []; dirty = true; }
      if (dbInstance.data.nextTeamId === undefined)         { dbInstance.data.nextTeamId = 1; dirty = true; }
      if (!dbInstance.data.announcements)                   { dbInstance.data.announcements = []; dirty = true; }
      if (dbInstance.data.nextAnnouncementId === undefined) { dbInstance.data.nextAnnouncementId = 1; dirty = true; }
      if (!dbInstance.data.auditLog)                        { dbInstance.data.auditLog = []; dirty = true; }
      if (dbInstance.data.nextAuditId === undefined)        { dbInstance.data.nextAuditId = 1; dirty = true; }
      if (!dbInstance.data.schedule)                          { dbInstance.data.schedule = []; dirty = true; }
      if (dbInstance.data.nextScheduleId === undefined)       { dbInstance.data.nextScheduleId = 1; dirty = true; }
      if (!dbInstance.data.gameServers)                       { dbInstance.data.gameServers = []; dirty = true; }
      if (dbInstance.data.nextGameServerId === undefined)     { dbInstance.data.nextGameServerId = 1; dirty = true; }
      // Add description to existing sponsors
      for (const s of dbInstance.data.sponsors) {
        if ((s as { description?: string | null }).description === undefined) { s.description = null; dirty = true; }
      }
      // Seed admin users from env if none exist
      if (!dbInstance.data.adminUsers || dbInstance.data.adminUsers.length === 0) {
        const envUsers = parseAdminUsersEnv();
        const adminUsers: AdminUser[] = envUsers.map((u, i) => ({
          id: i + 1,
          username: u.username,
          password_hash: hashPassword(u.password),
          role: (i === 0 ? "superadmin" : "admin") as AdminRole,
          created_at: new Date().toISOString(),
          totp_secret: null,
          totp_enabled: false,
          backup_codes: [],
        }));
        dbInstance.data.adminUsers = adminUsers;
        dbInstance.data.nextAdminUserId = adminUsers.length + 1;
        dirty = true;
      }
      if (dbInstance.data.nextAdminUserId === undefined) {
        dbInstance.data.nextAdminUserId = (dbInstance.data.adminUsers?.length ?? 0) + 1;
        dirty = true;
      }
      // Assign sort_order to streamers that predate the field
      const needsOrder = dbInstance.data.streamers.filter(s => (s as { sort_order?: number }).sort_order === undefined);
      if (needsOrder.length > 0) {
        const sorted = [...dbInstance.data.streamers].sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
        sorted.forEach((s, i) => { s.sort_order = i; });
        dirty = true;
      }
      for (const s of dbInstance.data.streamers) {
        if ((s as { tiktok_url?: string | null }).tiktok_url === undefined) { s.tiktok_url = null; dirty = true; }
      }
      const needsFeatured = dbInstance.data.streamers.filter(s => (s as { featured?: boolean }).featured === undefined);
      if (needsFeatured.length > 0) {
        needsFeatured.forEach(s => { s.featured = false; });
        dirty = true;
      }
      // Add streamer_id to existing schedule entries (orphan them to 0)
      for (const e of dbInstance.data.schedule) {
        if ((e as { streamer_id?: number }).streamer_id === undefined) {
          e.streamer_id = 0;
          dirty = true;
        }
        // Migrate platform: string → platforms: string[]
        const legacy = e as { platform?: string; platforms?: string[] };
        if (typeof legacy.platform === "string" && !Array.isArray(legacy.platforms)) {
          e.platforms = [legacy.platform];
          delete legacy.platform;
          dirty = true;
        }
        if (!Array.isArray(e.platforms)) {
          e.platforms = ["Twitch"];
          dirty = true;
        }
      }
      // Migrate existing admin users to include TOTP fields
      for (const u of dbInstance.data.adminUsers) {
        if ((u as { totp_secret?: string | null }).totp_secret === undefined) { u.totp_secret = null; dirty = true; }
        if ((u as { totp_enabled?: boolean }).totp_enabled === undefined)     { u.totp_enabled = false; dirty = true; }
        if ((u as { backup_codes?: string[] }).backup_codes === undefined)    { u.backup_codes = []; dirty = true; }
      }
      // Add show_from/show_until to existing announcements
      for (const a of dbInstance.data.announcements) {
        if ((a as { show_from?: string | null }).show_from === undefined) {
          (a as Announcement).show_from = null;
          dirty = true;
        }
        if ((a as { show_until?: string | null }).show_until === undefined) {
          (a as Announcement).show_until = null;
          dirty = true;
        }
      }
      if (dirty) dbInstance.write();
    }
  }
  return dbInstance as LowSync<DbData> & { data: DbData };
}

// ─── Admin Users ──────────────────────────────────────────────────

export function getAllAdminUsers(): Omit<AdminUser, "password_hash" | "totp_secret" | "backup_codes">[] {
  const db = getDb(); db.read();
  return (db.data?.adminUsers ?? []).map(
    ({ password_hash: _p, totp_secret: _s, backup_codes: _b, ...rest }) => rest
  );
}

export function getAdminUserByUsername(username: string): AdminUser | undefined {
  const db = getDb(); db.read();
  return db.data?.adminUsers.find(u => u.username === username);
}

export function validateAdminCredentials(username: string, password: string): AdminUser | null {
  const user = getAdminUserByUsername(username);
  if (!user) return null;
  return verifyPassword(password, user.password_hash) ? user : null;
}

export function createAdminUser(username: string, password: string, role: AdminRole): AdminUser {
  const db = getDb(); db.read();
  const user: AdminUser = {
    id: db.data.nextAdminUserId,
    username,
    password_hash: hashPassword(password),
    role,
    created_at: new Date().toISOString(),
    totp_secret: null,
    totp_enabled: false,
    backup_codes: [],
  };
  db.data.adminUsers.push(user);
  db.data.nextAdminUserId += 1;
  db.write();
  return user;
}

export function updateAdminUser(id: number, updates: { password?: string; role?: AdminRole }): boolean {
  const db = getDb(); db.read();
  const user = db.data.adminUsers.find(u => u.id === id);
  if (!user) return false;
  if (updates.password) user.password_hash = hashPassword(updates.password);
  if (updates.role) user.role = updates.role;
  db.write();
  return true;
}

export function deleteAdminUser(id: number): boolean {
  const db = getDb(); db.read();
  const before = db.data.adminUsers.length;
  db.data.adminUsers = db.data.adminUsers.filter(u => u.id !== id);
  db.write();
  return db.data.adminUsers.length < before;
}

export function setUserTotp(userId: number, secret: string, hashedCodes: string[]): boolean {
  const db = getDb(); db.read();
  const user = db.data.adminUsers.find(u => u.id === userId);
  if (!user) return false;
  user.totp_secret = secret;
  user.totp_enabled = true;
  user.backup_codes = hashedCodes;
  db.write();
  return true;
}

export function consumeBackupCode(userId: number, index: number): boolean {
  const db = getDb(); db.read();
  const user = db.data.adminUsers.find(u => u.id === userId);
  if (!user) return false;
  user.backup_codes = user.backup_codes.filter((_, i) => i !== index);
  db.write();
  return true;
}

export function resetUserTotp(userId: number): boolean {
  const db = getDb(); db.read();
  const user = db.data.adminUsers.find(u => u.id === userId);
  if (!user) return false;
  user.totp_secret = null;
  user.totp_enabled = false;
  user.backup_codes = [];
  db.write();
  return true;
}

export function countSuperadmins(): number {
  const db = getDb(); db.read();
  return (db.data?.adminUsers ?? []).filter(u => u.role === "superadmin").length;
}

// ─── Streamers ────────────────────────────────────────────────────

export function getAllStreamers(): Streamer[] {
  const db = getDb(); db.read();
  return [...(db.data?.streamers ?? [])].sort((a, b) => a.sort_order - b.sort_order);
}

export function getStreamerById(id: number): Streamer | undefined {
  const db = getDb(); db.read();
  return db.data?.streamers.find((s) => s.id === id);
}

export function createStreamer(input: StreamerInput): Streamer {
  const db = getDb(); db.read();
  const streamer: Streamer = {
    id: db.data.nextId,
    name: input.name,
    avatar_url: input.avatar_url ?? null,
    description: input.description ?? null,
    twitch_url: input.twitch_url ?? null,
    kick_url: input.kick_url ?? null,
    youtube_url: input.youtube_url ?? null,
    twitter_url: input.twitter_url ?? null,
    facebook_url: input.facebook_url ?? null,
    instagram_url: input.instagram_url ?? null,
    tiktok_url: input.tiktok_url ?? null,
    tags: input.tags ?? null,
    featured: input.featured ?? false,
    created_at: new Date().toISOString(),
    sort_order: db.data.streamers.length,
  };
  db.data.streamers.push(streamer);
  db.data.nextId += 1;
  db.write();
  return streamer;
}

export function updateStreamer(id: number, input: Partial<StreamerInput>): Streamer | undefined {
  const db = getDb(); db.read();
  const index = db.data.streamers.findIndex((s) => s.id === id);
  if (index === -1) return undefined;
  const existing = db.data.streamers[index];
  const updated: Streamer = {
    ...existing,
    name: input.name !== undefined ? input.name : existing.name,
    avatar_url: input.avatar_url !== undefined ? (input.avatar_url ?? null) : existing.avatar_url,
    description: input.description !== undefined ? (input.description ?? null) : existing.description,
    twitch_url: input.twitch_url !== undefined ? (input.twitch_url ?? null) : existing.twitch_url,
    kick_url: input.kick_url !== undefined ? (input.kick_url ?? null) : existing.kick_url,
    youtube_url: input.youtube_url !== undefined ? (input.youtube_url ?? null) : existing.youtube_url,
    twitter_url: input.twitter_url !== undefined ? (input.twitter_url ?? null) : existing.twitter_url,
    facebook_url: input.facebook_url !== undefined ? (input.facebook_url ?? null) : existing.facebook_url,
    instagram_url: input.instagram_url !== undefined ? (input.instagram_url ?? null) : existing.instagram_url,
    tiktok_url: input.tiktok_url !== undefined ? (input.tiktok_url ?? null) : existing.tiktok_url,
    tags: input.tags !== undefined ? (input.tags ?? null) : existing.tags,
    featured: input.featured !== undefined ? input.featured : existing.featured,
  };
  db.data.streamers[index] = updated;
  db.write();
  return updated;
}

export function deleteStreamer(id: number): boolean {
  const db = getDb(); db.read();
  const before = db.data.streamers.length;
  db.data.streamers = db.data.streamers.filter((s) => s.id !== id);
  db.write();
  return db.data.streamers.length < before;
}

export function getStreamerCount(): number {
  const db = getDb(); db.read();
  return db.data?.streamers.length ?? 0;
}

export function getFeaturedStreamers(): Streamer[] {
  const db = getDb(); db.read();
  return [...(db.data?.streamers ?? [])]
    .filter(s => s.featured)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export function reorderStreamers(orderedIds: number[]): void {
  const db = getDb(); db.read();
  orderedIds.forEach((id, index) => {
    const s = db.data.streamers.find((x) => x.id === id);
    if (s) s.sort_order = index;
  });
  db.write();
}

// ─── Partners ────────────────────────────────────────────────────

export function getAllPartners(): Partner[] {
  const db = getDb(); db.read();
  return [...(db.data?.partners ?? [])].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
}

export function createPartner(input: Omit<Partner, "id" | "created_at">): Partner {
  const db = getDb(); db.read();
  const partner: Partner = { ...input, id: db.data.nextPartnerId, created_at: new Date().toISOString() };
  db.data.partners.push(partner);
  db.data.nextPartnerId += 1;
  db.write();
  return partner;
}

export function updatePartner(id: number, input: Partial<Omit<Partner, "id" | "created_at">>): Partner | undefined {
  const db = getDb(); db.read();
  const index = db.data.partners.findIndex((p) => p.id === id);
  if (index === -1) return undefined;
  db.data.partners[index] = { ...db.data.partners[index], ...input };
  db.write();
  return db.data.partners[index];
}

export function deletePartner(id: number): boolean {
  const db = getDb(); db.read();
  const before = db.data.partners.length;
  db.data.partners = db.data.partners.filter((p) => p.id !== id);
  db.write();
  return db.data.partners.length < before;
}

// ─── Sponsors ────────────────────────────────────────────────────

const TIER_ORDER: Record<SponsorTier, number> = { gold: 0, silver: 1, bronze: 2 };

export function getAllSponsors(): Sponsor[] {
  const db = getDb(); db.read();
  return [...(db.data?.sponsors ?? [])].sort((a, b) => {
    const t = TIER_ORDER[a.tier] - TIER_ORDER[b.tier];
    return t !== 0 ? t : new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });
}

export function createSponsor(input: Omit<Sponsor, "id" | "created_at">): Sponsor {
  const db = getDb(); db.read();
  const sponsor: Sponsor = { ...input, id: db.data.nextSponsorId, created_at: new Date().toISOString() };
  db.data.sponsors.push(sponsor);
  db.data.nextSponsorId += 1;
  db.write();
  return sponsor;
}

export function updateSponsor(id: number, input: Partial<Omit<Sponsor, "id" | "created_at">>): Sponsor | undefined {
  const db = getDb(); db.read();
  const index = db.data.sponsors.findIndex((s) => s.id === id);
  if (index === -1) return undefined;
  db.data.sponsors[index] = { ...db.data.sponsors[index], ...input };
  db.write();
  return db.data.sponsors[index];
}

export function deleteSponsor(id: number): boolean {
  const db = getDb(); db.read();
  const before = db.data.sponsors.length;
  db.data.sponsors = db.data.sponsors.filter((s) => s.id !== id);
  db.write();
  return db.data.sponsors.length < before;
}

// ─── Settings ────────────────────────────────────────────────────

export const SETTINGS_KEYS = [
  "merch_url",
  "about_heading", "about_tagline", "about_mission",
  "about_f1_title", "about_f1_desc",
  "about_f2_title", "about_f2_desc",
  "about_f3_title", "about_f3_desc",
  "discord_url", "twitter_url", "youtube_url", "twitch_url", "instagram_url", "facebook_url",
] as const;

export type SettingsKey = typeof SETTINGS_KEYS[number];

export function getSetting(key: string): string | null {
  const db = getDb(); db.read();
  return db.data?.settings?.[key] ?? null;
}

export function setSettings(updates: Partial<Record<SettingsKey, string>>): void {
  const db = getDb(); db.read();
  for (const [key, value] of Object.entries(updates)) {
    if (typeof value === "string") db.data.settings[key] = value;
  }
  db.write();
}

// ─── Team ─────────────────────────────────────────────────────────

export function getAllTeamMembers(): TeamMember[] {
  const db = getDb(); db.read();
  return [...(db.data?.team ?? [])].sort((a, b) => a.sort_order - b.sort_order);
}

export function createTeamMember(input: Omit<TeamMember, "id" | "sort_order" | "created_at">): TeamMember {
  const db = getDb(); db.read();
  const member: TeamMember = {
    ...input,
    id: db.data.nextTeamId,
    sort_order: db.data.team.length,
    created_at: new Date().toISOString(),
  };
  db.data.team.push(member);
  db.data.nextTeamId += 1;
  db.write();
  return member;
}

export function updateTeamMember(id: number, input: Partial<Omit<TeamMember, "id" | "sort_order" | "created_at">>): TeamMember | undefined {
  const db = getDb(); db.read();
  const index = db.data.team.findIndex((m) => m.id === id);
  if (index === -1) return undefined;
  db.data.team[index] = { ...db.data.team[index], ...input };
  db.write();
  return db.data.team[index];
}

export function deleteTeamMember(id: number): boolean {
  const db = getDb(); db.read();
  const before = db.data.team.length;
  db.data.team = db.data.team.filter((m) => m.id !== id);
  db.write();
  return db.data.team.length < before;
}

export function reorderTeamMembers(orderedIds: number[]): void {
  const db = getDb(); db.read();
  orderedIds.forEach((id, index) => {
    const m = db.data.team.find((x) => x.id === id);
    if (m) m.sort_order = index;
  });
  db.write();
}

// ─── Announcements ────────────────────────────────────────────────

export function getAllAnnouncements(): Announcement[] {
  const db = getDb(); db.read();
  return [...(db.data?.announcements ?? [])].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function getActiveAnnouncements(): Announcement[] {
  const now = new Date();
  return getAllAnnouncements().filter((a) => {
    if (!a.active) return false;
    if (a.show_from && new Date(a.show_from) > now) return false;
    if (a.show_until && new Date(a.show_until) < now) return false;
    return true;
  });
}

export function createAnnouncement(input: Omit<Announcement, "id" | "created_at">): Announcement {
  const db = getDb(); db.read();
  const announcement: Announcement = {
    ...input,
    id: db.data.nextAnnouncementId,
    created_at: new Date().toISOString(),
  };
  db.data.announcements.push(announcement);
  db.data.nextAnnouncementId += 1;
  db.write();
  return announcement;
}

export function updateAnnouncement(id: number, input: Partial<Omit<Announcement, "id" | "created_at">>): Announcement | undefined {
  const db = getDb(); db.read();
  const index = db.data.announcements.findIndex((a) => a.id === id);
  if (index === -1) return undefined;
  db.data.announcements[index] = { ...db.data.announcements[index], ...input };
  db.write();
  return db.data.announcements[index];
}

export function deleteAnnouncement(id: number): boolean {
  const db = getDb(); db.read();
  const before = db.data.announcements.length;
  db.data.announcements = db.data.announcements.filter((a) => a.id !== id);
  db.write();
  return db.data.announcements.length < before;
}

// ─── Schedule ─────────────────────────────────────────────────────

const DAY_ORDER: Record<DayOfWeek, number> = {
  Monday: 0, Tuesday: 1, Wednesday: 2, Thursday: 3,
  Friday: 4, Saturday: 5, Sunday: 6,
};

export function getAllScheduleEntries(): ScheduleEntry[] {
  const db = getDb(); db.read();
  return [...(db.data?.schedule ?? [])].sort((a, b) => {
    const dayDiff = DAY_ORDER[a.day] - DAY_ORDER[b.day];
    if (dayDiff !== 0) return dayDiff;
    return a.start_time.localeCompare(b.start_time);
  });
}

export function getScheduleByStreamerId(streamerId: number): ScheduleEntry[] {
  const db = getDb(); db.read();
  return [...(db.data?.schedule ?? [])]
    .filter(e => e.streamer_id === streamerId)
    .sort((a, b) => {
      const dayDiff = DAY_ORDER[a.day] - DAY_ORDER[b.day];
      if (dayDiff !== 0) return dayDiff;
      return a.start_time.localeCompare(b.start_time);
    });
}

export function deleteScheduleEntriesByStreamerId(streamerId: number): void {
  const db = getDb(); db.read();
  db.data.schedule = db.data.schedule.filter(e => e.streamer_id !== streamerId);
  db.write();
}

export function createScheduleEntry(input: Omit<ScheduleEntry, "id" | "sort_order" | "created_at">): ScheduleEntry {
  const db = getDb(); db.read();
  const entry: ScheduleEntry = {
    ...input,
    id: db.data.nextScheduleId,
    sort_order: db.data.schedule.filter(e => e.streamer_id === input.streamer_id).length,
    created_at: new Date().toISOString(),
  };
  db.data.schedule.push(entry);
  db.data.nextScheduleId += 1;
  db.write();
  return entry;
}

export function updateScheduleEntry(id: number, input: Partial<Omit<ScheduleEntry, "id" | "sort_order" | "created_at">>): ScheduleEntry | undefined {
  const db = getDb(); db.read();
  const index = db.data.schedule.findIndex((e) => e.id === id);
  if (index === -1) return undefined;
  db.data.schedule[index] = { ...db.data.schedule[index], ...input };
  db.write();
  return db.data.schedule[index];
}

export function deleteScheduleEntry(id: number): boolean {
  const db = getDb(); db.read();
  const before = db.data.schedule.length;
  db.data.schedule = db.data.schedule.filter((e) => e.id !== id);
  db.write();
  return db.data.schedule.length < before;
}

// ─── Audit Log ────────────────────────────────────────────────────

export function logAudit(entry: Omit<AuditEntry, "id" | "timestamp">): void {
  const db = getDb(); db.read();
  db.data.auditLog.push({
    ...entry,
    id: db.data.nextAuditId,
    timestamp: new Date().toISOString(),
  });
  db.data.nextAuditId += 1;
  // Keep last 500 entries
  if (db.data.auditLog.length > 500) {
    db.data.auditLog = db.data.auditLog.slice(-500);
  }
  db.write();
}

export function getAuditLog(): AuditEntry[] {
  const db = getDb(); db.read();
  return [...(db.data?.auditLog ?? [])].reverse();
}

// ─── Game Servers ─────────────────────────────────────────────────

export function getAllGameServers(): GameServer[] {
  const db = getDb(); db.read();
  return [...(db.data?.gameServers ?? [])].sort((a, b) => a.sort_order - b.sort_order);
}

export function getGameServerById(id: number): GameServer | undefined {
  const db = getDb(); db.read();
  return db.data?.gameServers.find((s) => s.id === id);
}

export function createGameServer(input: Omit<GameServer, "id" | "sort_order" | "created_at">): GameServer {
  const db = getDb(); db.read();
  const server: GameServer = {
    ...input,
    id: db.data.nextGameServerId,
    sort_order: db.data.gameServers.length,
    created_at: new Date().toISOString(),
  };
  db.data.gameServers.push(server);
  db.data.nextGameServerId += 1;
  db.write();
  return server;
}

export function updateGameServer(id: number, input: Partial<Omit<GameServer, "id" | "sort_order" | "created_at">>): GameServer | undefined {
  const db = getDb(); db.read();
  const index = db.data.gameServers.findIndex((s) => s.id === id);
  if (index === -1) return undefined;
  db.data.gameServers[index] = { ...db.data.gameServers[index], ...input };
  db.write();
  return db.data.gameServers[index];
}

export function deleteGameServer(id: number): boolean {
  const db = getDb(); db.read();
  const before = db.data.gameServers.length;
  db.data.gameServers = db.data.gameServers.filter((s) => s.id !== id);
  db.write();
  return db.data.gameServers.length < before;
}

export function reorderGameServers(orderedIds: number[]): void {
  const db = getDb(); db.read();
  orderedIds.forEach((id, index) => {
    const s = db.data.gameServers.find((x) => x.id === id);
    if (s) s.sort_order = index;
  });
  db.write();
}

// ─── Backup / Restore ─────────────────────────────────────────────

export function getFullBackup(): DbData {
  const db = getDb(); db.read();
  return JSON.parse(JSON.stringify(db.data)) as DbData;
}

export function restoreFromBackup(data: DbData): void {
  const db = getDb();
  db.data = data;
  db.write();
  // Reset singleton so next read picks up fresh data
  dbInstance = null;
}
