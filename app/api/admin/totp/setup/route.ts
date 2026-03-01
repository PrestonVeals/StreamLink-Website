import { NextRequest, NextResponse } from "next/server";
import { verifyTempToken } from "@/lib/auth";
import { generateSecret, generateOtpAuthUrl, generateBackupCodes } from "@/lib/totp";

/** GET — generate TOTP secret + QR URL + backup codes (requires tempToken in Authorization header) */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tempToken = authHeader.slice(7);
  const tokenResult = verifyTempToken(tempToken);
  if (!tokenResult.valid) {
    return NextResponse.json({ error: "Token expired. Please log in again." }, { status: 401 });
  }

  const secret = generateSecret();
  const otpUrl = generateOtpAuthUrl(tokenResult.username, secret);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(otpUrl)}`;
  const backupCodes = generateBackupCodes();

  return NextResponse.json({ secret, qrUrl, backupCodes });
}
