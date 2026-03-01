import { createHmac, createHash, randomBytes } from "crypto";

// ─── Base32 (RFC 4648) ────────────────────────────────────────────

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Encode(buf: Buffer): string {
  let result = "";
  let bits = 0;
  let value = 0;
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      result += B32[(value >>> (bits - 5)) & 0x1f];
      bits -= 5;
    }
  }
  if (bits > 0) result += B32[(value << (5 - bits)) & 0x1f];
  return result;
}

function base32Decode(str: string): Buffer {
  const s = str.toUpperCase().replace(/=+$/, "");
  const bytes: number[] = [];
  let bits = 0;
  let value = 0;
  for (const char of s) {
    const idx = B32.indexOf(char);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

// ─── HOTP / TOTP (RFC 4226 / 6238) ───────────────────────────────

function hotp(secret: string, counter: number): string {
  const key = base32Decode(secret);
  const buf = Buffer.alloc(8);
  buf.writeUInt32BE(Math.floor(counter / 0x100000000), 0);
  buf.writeUInt32BE(counter >>> 0, 4);
  const hmac = createHmac("sha1", key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return (code % 1_000_000).toString().padStart(6, "0");
}

/** Generate a 20-byte base32 TOTP secret. */
export function generateSecret(): string {
  return base32Encode(randomBytes(20));
}

/** Verify a 6-digit TOTP code with ±1 window (90 s tolerance). */
export function verifyToken(secret: string, token: string): boolean {
  if (!/^\d{6}$/.test(token)) return false;
  const counter = Math.floor(Date.now() / 30_000);
  for (let i = -1; i <= 1; i++) {
    if (hotp(secret, counter + i) === token) return true;
  }
  return false;
}

/** Build an otpauth:// URL for QR codes. */
export function generateOtpAuthUrl(username: string, secret: string): string {
  const issuer = "StreamLink";
  const label = encodeURIComponent(`${issuer}:${username}`);
  return `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
}

// ─── Backup codes ─────────────────────────────────────────────────

/** Generate 8 random backup codes in XXXX-XXXX hex format. */
export function generateBackupCodes(): string[] {
  return Array.from({ length: 8 }, () => {
    const b = randomBytes(4);
    return `${b.readUInt16BE(0).toString(16).padStart(4, "0").toUpperCase()}-${b.readUInt16BE(2).toString(16).padStart(4, "0").toUpperCase()}`;
  });
}

/** SHA-256 hex hash of a normalised backup code. */
export function hashBackupCode(code: string): string {
  return createHash("sha256")
    .update(code.toUpperCase().replace(/[\s-]/g, ""))
    .digest("hex");
}

/** Returns the array index of a matching hash, or null. */
export function verifyBackupCode(code: string, hashes: string[]): number | null {
  const h = hashBackupCode(code);
  const idx = hashes.indexOf(h);
  return idx === -1 ? null : idx;
}
