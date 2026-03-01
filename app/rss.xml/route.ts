import { getActiveAnnouncements } from "@/lib/db";
import type { Announcement } from "@/lib/db";

export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  let announcements: Announcement[] = [];
  try { announcements = getActiveAnnouncements(); } catch { /* empty */ }

  const items = announcements
    .map((a) => `
    <item>
      <title>${escapeXml(a.title)}</title>
      <description>${escapeXml(a.body)}</description>
      <link>${base}</link>
      <guid isPermaLink="false">announcement-${a.id}</guid>
      <pubDate>${new Date(a.created_at).toUTCString()}</pubDate>
      <category>${escapeXml(a.type)}</category>
    </item>`)
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>StreamLink Announcements</title>
    <link>${base}</link>
    <description>Latest announcements from StreamLink stream team.</description>
    <language>en-us</language>
    <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml" />
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
