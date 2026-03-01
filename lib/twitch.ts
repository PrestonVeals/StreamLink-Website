// Twitch Helix API helpers — server-side only
// Requires TWITCH_CLIENT_ID + TWITCH_CLIENT_SECRET env vars.
// Gracefully returns empty set if not configured or if the API fails.

let tokenData: { token: string; expiresAt: number } | null = null;
let liveData: { usernames: Set<string>; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string | null> {
  const clientId = process.env.TWITCH_CLIENT_ID;
  const clientSecret = process.env.TWITCH_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  if (tokenData && Date.now() < tokenData.expiresAt) return tokenData.token;

  try {
    const res = await fetch("https://id.twitch.tv/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "client_credentials",
      }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    tokenData = {
      token: data.access_token,
      expiresAt: Date.now() + (data.expires_in - 300) * 1000,
    };
    return tokenData.token;
  } catch {
    return null;
  }
}

/** Returns the set of Twitch login names (lowercase) that are currently live. */
export async function getLiveUsernames(logins: string[]): Promise<Set<string>> {
  if (!logins.length) return new Set();

  // 60-second in-memory cache
  if (liveData && Date.now() < liveData.expiresAt) return liveData.usernames;

  try {
    const clientId = process.env.TWITCH_CLIENT_ID;
    const token = await getAccessToken();
    if (!token || !clientId) return new Set();

    const params = new URLSearchParams();
    logins.slice(0, 100).forEach((l) => params.append("user_login", l.toLowerCase()));

    const res = await fetch(`https://api.twitch.tv/helix/streams?${params}`, {
      headers: { Authorization: `Bearer ${token}`, "Client-Id": clientId },
      cache: "no-store",
    });
    if (!res.ok) return new Set();

    const { data } = await res.json();
    const live = new Set<string>(
      (data as { user_login: string }[]).map((s) => s.user_login.toLowerCase())
    );
    liveData = { usernames: live, expiresAt: Date.now() + 60_000 };
    return live;
  } catch {
    return new Set();
  }
}

/** Extracts the Twitch login from a twitch.tv URL. */
export function extractTwitchLogin(url: string | null): string | null {
  if (!url) return null;
  const match = url.match(/twitch\.tv\/([^/?\s]+)/i);
  return match ? match[1].toLowerCase() : null;
}
