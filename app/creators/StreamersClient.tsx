"use client";

import { useState, useMemo } from "react";
import StreamerCard from "@/components/StreamerCard";
import type { Streamer } from "@/lib/db";

const PLATFORMS = [
  { key: "twitch_url",    label: "Twitch"    },
  { key: "kick_url",      label: "Kick"      },
  { key: "youtube_url",   label: "YouTube"   },
  { key: "twitter_url",   label: "X/Twitter" },
  { key: "instagram_url", label: "Instagram" },
  { key: "tiktok_url",    label: "TikTok"    },
] as const;

type PlatformKey = (typeof PLATFORMS)[number]["key"];

export default function StreamersClient({ streamers, liveIds = [], upcomingIds = [] }: { streamers: Streamer[]; liveIds?: number[]; upcomingIds?: number[] }) {
  const liveSet = useMemo(() => new Set(liveIds), [liveIds]);
  const upcomingSet = useMemo(() => new Set(upcomingIds), [upcomingIds]);
  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState<PlatformKey | "">("");
  const [liveOnly, setLiveOnly] = useState(false);

  // Determine which platform filters are meaningful (at least 1 streamer has that platform)
  const activePlatforms = PLATFORMS.filter((p) =>
    streamers.some((s) => s[p.key as keyof Streamer])
  );

  const filtered = useMemo(() => {
    // Live streamers always sort to the top, preserving relative order within each group
    const priority = (s: Streamer) => liveSet.has(s.id) ? 0 : upcomingSet.has(s.id) ? 1 : 2;
    let result = [...streamers].sort((a, b) => priority(a) - priority(b));
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter((s) => {
        const tags: string[] = s.tags ? JSON.parse(s.tags) : [];
        return (
          s.name.toLowerCase().includes(q) ||
          (s.description ?? "").toLowerCase().includes(q) ||
          tags.some((t) => t.toLowerCase().includes(q))
        );
      });
    }
    if (platform) {
      result = result.filter((s) => !!s[platform as keyof Streamer]);
    }
    if (liveOnly) {
      result = result.filter((s) => liveSet.has(s.id));
    }
    return result;
  }, [streamers, search, platform, liveOnly, liveSet]);

  if (streamers.length === 0) {
    return (
      <div
        className="rounded-2xl p-10 sm:p-20 text-center"
        style={{
          background: "linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)",
          border: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <div
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6"
          style={{ background: "rgba(124,58,237,0.14)", border: "1px solid rgba(139,92,246,0.20)" }}
        >
          <svg className="w-8 h-8" style={{ color: "rgba(167,139,250,0.7)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-white mb-2">No streamers yet</h3>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
          The roster is empty — check back soon.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Search + Platform filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        {/* Search input */}
        <div className="relative flex-1 max-w-sm">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
            style={{ color: "rgba(255,255,255,0.25)" }}
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            className="input-glass pl-9 text-sm"
            placeholder="Search by name, tag…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Platform filter pills */}
        {activePlatforms.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {/* Live filter — only shown when at least one streamer is live */}
            {liveIds.length > 0 && (
              <button
                onClick={() => setLiveOnly(!liveOnly)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5"
                style={
                  liveOnly
                    ? { background: "rgba(239,68,68,0.20)", color: "rgba(252,165,165,1)", border: "1px solid rgba(239,68,68,0.45)" }
                    : { background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.45)", border: "1px solid rgba(255,255,255,0.08)" }
                }
              >
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: liveOnly ? "rgba(252,165,165,1)" : "rgba(255,255,255,0.5)" }} />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5" style={{ background: liveOnly ? "rgba(252,165,165,1)" : "rgba(255,255,255,0.45)" }} />
                </span>
                Live
              </button>
            )}
            <button
              onClick={() => setPlatform("")}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
              style={
                platform === ""
                  ? { background: "rgba(139,92,246,0.25)", color: "rgba(196,181,253,1)", border: "1px solid rgba(139,92,246,0.40)" }
                  : { background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.45)", border: "1px solid rgba(255,255,255,0.08)" }
              }
            >
              All
            </button>
            {activePlatforms.map((p) => (
              <button
                key={p.key}
                onClick={() => setPlatform(platform === p.key ? "" : p.key)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
                style={
                  platform === p.key
                    ? { background: "rgba(139,92,246,0.25)", color: "rgba(196,181,253,1)", border: "1px solid rgba(139,92,246,0.40)" }
                    : { background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.45)", border: "1px solid rgba(255,255,255,0.08)" }
                }
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results count hint when filtered */}
      {(search || platform || liveOnly) && (
        <div className="mb-5 flex items-center gap-3">
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
            {filtered.length === 0
              ? "No results"
              : `${filtered.length} result${filtered.length !== 1 ? "s" : ""}`}
          </p>
          <button
            onClick={() => { setSearch(""); setPlatform(""); setLiveOnly(false); }}
            className="text-xs px-2.5 py-1 rounded-lg transition-colors"
            style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.40)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            Clear
          </button>
        </div>
      )}

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((streamer) => (
            <StreamerCard key={streamer.id} streamer={streamer} isLive={liveSet.has(streamer.id)} isUpcoming={!liveSet.has(streamer.id) && upcomingSet.has(streamer.id)} />
          ))}
        </div>
      ) : (
        <div
          className="rounded-2xl p-10 text-center"
          style={{
            background: "linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <p className="text-white/40 text-sm">No streamers match your search.</p>
        </div>
      )}
    </>
  );
}
