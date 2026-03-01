import { createHmac, scryptSync, randomBytes, timingSafeEqual } from "crypto";

export const SESSION_COOKIE = "sl_session";
export type AdminRole = "superadmin" | "admin";

// ─── Temp token (5-min pre-2FA token) ────────────────────────────

const TEMP_TOKEN_MAX_AGE_MS = 5 * 60 * 1000; // 5 minutes

/** Issued after password verification, before TOTP is confirmed. */
export function createTempToken(username: string): string {
  const timestamp = Date.now();
  const payload = `${username}:totp-pending:${timestamp}`;
  const sig = createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
  return Buffer.from(`${payload}:${sig}`).toString("base64url");
}

export function verifyTempToken(token: string): { valid: true; username: string } | { valid: false } {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    // format: username:totp-pending:timestamp:sig
    const lastColon = decoded.lastIndexOf(":");
    if (lastColon === -1) return { valid: false };

    const payload = decoded.slice(0, lastColon);
    const sig = decoded.slice(lastColon + 1);

    const expectedSig = createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
    if (sig !== expectedSig) return { valid: false };

    // payload = username:totp-pending:timestamp
    const tsColon = payload.lastIndexOf(":");
    if (tsColon === -1) return { valid: false };
    const withoutTs = payload.slice(0, tsColon);

    // withoutTs must end with ":totp-pending"
    const claimSuffix = ":totp-pending";
    if (!withoutTs.endsWith(claimSuffix)) return { valid: false };
    const username = withoutTs.slice(0, withoutTs.length - claimSuffix.length);

    const timestamp = parseInt(payload.slice(tsColon + 1), 10);
    if (isNaN(timestamp) || Date.now() - timestamp > TEMP_TOKEN_MAX_AGE_MS) return { valid: false };

    return { valid: true, username };
  } catch {
    return { valid: false };
  }
}

const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || "fallback-dev-secret-change-in-production";
const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const colonIdx = stored.indexOf(":");
    if (colonIdx === -1) return false;
    const salt = stored.slice(0, colonIdx);
    const hash = stored.slice(colonIdx + 1);
    const expected = Buffer.from(hash, "hex");
    const actual = scryptSync(password, salt, 64);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

// Token format: base64url(username:role:timestamp:hmac)
export function createSessionToken(username: string, role: AdminRole): string {
  const timestamp = Date.now();
  const payload = `${username}:${role}:${timestamp}`;
  const sig = createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
  return Buffer.from(`${payload}:${sig}`).toString("base64url");
}

export function verifySessionToken(token: string): { valid: boolean; username?: string; role?: AdminRole } {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    // format: username:role:timestamp:sig
    const lastColon = decoded.lastIndexOf(":");
    if (lastColon === -1) return { valid: false };

    const payload = decoded.slice(0, lastColon);
    const sig = decoded.slice(lastColon + 1);

    const expectedSig = createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
    if (sig !== expectedSig) return { valid: false };

    // payload = username:role:timestamp
    const tsColon = payload.lastIndexOf(":");
    if (tsColon === -1) return { valid: false };

    const timestamp = parseInt(payload.slice(tsColon + 1), 10);
    if (isNaN(timestamp) || Date.now() - timestamp > SESSION_MAX_AGE_MS) return { valid: false };

    const roleColon = payload.lastIndexOf(":", tsColon - 1);
    if (roleColon === -1) return { valid: false };

    const username = payload.slice(0, roleColon);
    const role = payload.slice(roleColon + 1, tsColon) as AdminRole;

    if (role !== "superadmin" && role !== "admin") return { valid: false };

    return { valid: true, username, role };
  } catch {
    return { valid: false };
  }
}

/** Parse ADMIN_USERS env var → { username: password } — used only for DB seeding migration */
export function parseAdminUsersEnv(): { username: string; password: string }[] {
  const raw = process.env.ADMIN_USERS || "";
  const result: { username: string; password: string }[] = [];
  for (const pair of raw.split(",")) {
    const colonIdx = pair.trim().indexOf(":");
    if (colonIdx > 0) {
      const username = pair.trim().slice(0, colonIdx);
      const password = pair.trim().slice(colonIdx + 1);
      if (username && password) result.push({ username, password });
    }
  }
  return result;
}
