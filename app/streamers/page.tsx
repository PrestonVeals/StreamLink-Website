import type { Metadata } from "next";
import { getAllStreamers, getAllScheduleEntries } from "@/lib/db";
import type { Streamer } from "@/lib/db";
import { getLiveUsernames, extractTwitchLogin } from "@/lib/twitch";
import { parseTimeToUTC } from "@/lib/tz";
import StreamersClient from "./StreamersClient";

const JS_DAY_TO_NAME = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

export const metadata: Metadata = {
  title: "Streamers — StreamLink",
  description: "Meet the StreamLink roster — creators and players streaming across Twitch, Kick, YouTube, and more.",
};

export const dynamic = "force-dynamic";

export default async function StreamersPage() {
  let streamers: Streamer[] = [];
  let liveIds: number[] = [];
  let upcomingIds: number[] = [];
  try {
    streamers = getAllStreamers();
    const logins = streamers
      .map((s) => extractTwitchLogin(s.twitch_url))
      .filter(Boolean) as string[];
    if (logins.length > 0) {
      const liveSet = await getLiveUsernames(logins);
      liveIds = streamers
        .filter((s) => { const l = extractTwitchLogin(s.twitch_url); return l && liveSet.has(l); })
        .map((s) => s.id);
    }
    // Compute upcoming: starting within 2 hours, OR currently within their scheduled window
    const now = new Date();
    const todayName = JS_DAY_TO_NAME[now.getDay()];
    const nowMs = now.getTime();
    upcomingIds = getAllScheduleEntries()
      .filter(e => e.streamer_id > 0 && e.day === todayName)
      .filter(e => {
        const startUTC = parseTimeToUTC(e.start_time, e.timezone, now);
        const endUTC   = parseTimeToUTC(e.end_time,   e.timezone, now);
        if (!startUTC) return false;
        const msUntilStart = startUTC.getTime() - nowMs;
        // Starting within 2 hours
        if (msUntilStart > 0 && msUntilStart <= 2 * 60 * 60 * 1000) return true;
        // Currently live window (for non-Twitch platforms not detected by API)
        if (endUTC && nowMs >= startUTC.getTime() && nowMs <= endUTC.getTime()) return true;
        return false;
      })
      .map(e => e.streamer_id);
  } catch {
    streamers = [];
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      {/* Header */}
      <div className="mb-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3">
          <div>
            <p
              className="text-xs font-semibold tracking-[0.18em] uppercase mb-3"
              style={{ color: "rgba(167,139,250,0.7)" }}
            >
              Roster
            </p>
            <h1
              className="text-4xl sm:text-5xl font-extrabold leading-none tracking-tight"
              style={{
                background: "linear-gradient(to right, #ffffff 0%, #c4b5fd 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Streamers
            </h1>
          </div>
          {streamers.length > 0 && (
            <div
              className="text-sm font-medium px-4 py-2 rounded-full mb-1"
              style={{
                background: "rgba(124,58,237,0.14)",
                border: "1px solid rgba(139,92,246,0.22)",
                color: "rgba(196,181,253,0.8)",
              }}
            >
              {streamers.length} creator{streamers.length !== 1 ? "s" : ""}
            </div>
          )}
        </div>

        {/* Divider */}
        <div
          className="mt-6 h-px"
          style={{
            background: "linear-gradient(to right, rgba(139,92,246,0.4), rgba(255,255,255,0.05), transparent)",
          }}
        />
      </div>

      <StreamersClient streamers={streamers} liveIds={liveIds} upcomingIds={upcomingIds} />
    </div>
  );
}
