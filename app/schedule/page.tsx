import { getAllScheduleEntries, getAllStreamers } from "@/lib/db";
import type { Metadata } from "next";
import ScheduleClient from "./ScheduleClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Stream Schedule — StreamLink",
  description: "See when StreamLink members are live. Full weekly streaming schedule across all platforms.",
};

export default function SchedulePage() {
  let schedule = getAllScheduleEntries().filter(e => e.streamer_id > 0);
  let streamersMap: Record<number, (typeof streamers)[number]> = {};
  let streamers: ReturnType<typeof getAllStreamers> = [];
  try {
    schedule = getAllScheduleEntries().filter(e => e.streamer_id > 0);
    streamers = getAllStreamers();
    streamersMap = Object.fromEntries(streamers.map(s => [s.id, s]));
  } catch { /* empty */ }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {/* Header */}
      <div className="mb-12">
        <p className="text-xs font-semibold tracking-[0.16em] uppercase mb-3" style={{ color: "rgba(167,139,250,0.65)" }}>
          StreamLink
        </p>
        <h1
          className="text-4xl sm:text-5xl font-extrabold mb-4 leading-tight"
          style={{
            background: "linear-gradient(135deg, #ffffff 0%, #c4b5fd 60%, #8b5cf6 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Stream Schedule
        </h1>
        <p className="text-lg" style={{ color: "rgba(255,255,255,0.45)" }}>
          When and where you can catch the team live.
        </p>
      </div>

      <ScheduleClient schedule={schedule} streamersMap={streamersMap} />
    </div>
  );
}
