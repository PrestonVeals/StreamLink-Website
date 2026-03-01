"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import type { ScheduleEntry, DayOfWeek, Streamer } from "@/lib/db";
import { getOffsetMin, parseTimeToUTC } from "@/lib/tz";

const DAYS: DayOfWeek[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const PLATFORM_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  Twitch:    { bg: "rgba(145,70,255,0.12)",  border: "rgba(145,70,255,0.28)",  text: "rgba(200,160,255,0.9)"  },
  Kick:      { bg: "rgba(83,185,84,0.12)",   border: "rgba(83,185,84,0.28)",   text: "rgba(140,220,140,0.9)"  },
  YouTube:   { bg: "rgba(255,0,0,0.10)",     border: "rgba(255,0,0,0.22)",     text: "rgba(255,120,120,0.9)"  },
  Facebook:  { bg: "rgba(24,119,242,0.12)",  border: "rgba(24,119,242,0.28)",  text: "rgba(100,165,255,0.9)"  },
  Instagram: { bg: "rgba(225,48,108,0.12)",  border: "rgba(225,48,108,0.28)",  text: "rgba(255,130,160,0.9)"  },
  Other:     { bg: "rgba(139,92,246,0.12)",  border: "rgba(139,92,246,0.28)",  text: "rgba(196,181,253,0.9)"  },
};

const DAY_ACCENTS: Record<DayOfWeek, string> = {
  Monday:    "rgba(139,92,246,0.7)",
  Tuesday:   "rgba(99,102,241,0.7)",
  Wednesday: "rgba(59,130,246,0.7)",
  Thursday:  "rgba(16,185,129,0.7)",
  Friday:    "rgba(245,158,11,0.7)",
  Saturday:  "rgba(239,68,68,0.7)",
  Sunday:    "rgba(236,72,153,0.7)",
};

const JS_DAY_TO_NAME: DayOfWeek[] = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function parseTimeInTimezone(timeStr: string, rawTz: string): Date | null {
  return parseTimeToUTC(timeStr, rawTz);
}

/** True if the source timezone has the same UTC offset as the viewer's device. */
function isSameOffsetAsLocal(rawTz: string): boolean {
  const srcOffset = getOffsetMin(rawTz);
  if (srcOffset === null) return true; // unknown — don't show confusing parenthetical
  return srcOffset === -new Date().getTimezoneOffset();
}

function fmt12h(date: Date): string {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

function getLocalTzAbbr(): string {
  return (
    new Intl.DateTimeFormat("en-US", { timeZoneName: "short" })
      .formatToParts(new Date())
      .find(p => p.type === "timeZoneName")?.value ?? ""
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function PlatformBadge({ platform, url }: { platform: string; url: string | null }) {
  const style = PLATFORM_COLORS[platform] ?? PLATFORM_COLORS.Other;
  const cls = "text-xs font-bold px-2.5 py-1 rounded-lg flex-shrink-0 transition-opacity";
  const inlineStyle = { background: style.bg, border: `1px solid ${style.border}`, color: style.text, textDecoration: "none" };
  if (url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={`${cls} hover:opacity-80`} style={inlineStyle}>
        {platform} ↗
      </a>
    );
  }
  return <span className={cls} style={inlineStyle}>{platform}</span>;
}

function getPlatformUrl(streamer: Streamer, platform: string): string | null {
  const map: Record<string, string | null> = {
    Twitch:    streamer.twitch_url,
    Kick:      streamer.kick_url,
    YouTube:   streamer.youtube_url,
    Facebook:  streamer.facebook_url,
    Instagram: streamer.instagram_url,
  };
  return map[platform] ?? null;
}

function TimeDisplay({ entry, mounted, localTzAbbr }: {
  entry: ScheduleEntry;
  mounted: boolean;
  localTzAbbr: string;
}) {
  if (!mounted) {
    return (
      <span className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.55)" }}>
        {entry.start_time} – {entry.end_time}
        <span className="ml-1.5 text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>{entry.timezone}</span>
      </span>
    );
  }

  const startUTC = parseTimeInTimezone(entry.start_time, entry.timezone);
  const endUTC   = parseTimeInTimezone(entry.end_time,   entry.timezone);

  if (!startUTC || !endUTC) {
    // Unrecognised timezone — show original
    return (
      <span className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.55)" }}>
        {entry.start_time} – {entry.end_time}
        <span className="ml-1.5 text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>{entry.timezone}</span>
      </span>
    );
  }

  const localStart = fmt12h(startUTC);
  const localEnd   = fmt12h(endUTC);

  if (isSameOffsetAsLocal(entry.timezone)) {
    return (
      <span className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.55)" }}>
        {localStart} – {localEnd}
        <span className="ml-1.5 text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>{localTzAbbr}</span>
      </span>
    );
  }

  // Different timezone: show converted + original in muted parenthetical
  return (
    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.55)" }}>
        {localStart} – {localEnd}
        <span className="ml-1.5 text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>{localTzAbbr}</span>
      </span>
      <span className="text-xs" style={{ color: "rgba(255,255,255,0.20)" }}>
        ({entry.start_time} – {entry.end_time} {entry.timezone})
      </span>
    </span>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface Props {
  schedule: ScheduleEntry[];
  streamersMap: Record<number, Streamer>;
}

export default function ScheduleClient({ schedule, streamersMap }: Props) {
  const byDay: Record<string, ScheduleEntry[]> = {};
  for (const entry of schedule) {
    if (!byDay[entry.day]) byDay[entry.day] = [];
    byDay[entry.day].push(entry);
  }

  const activeDays = DAYS.filter(d => byDay[d]?.length);
  const todayName = JS_DAY_TO_NAME[new Date().getDay()];
  const defaultDay = activeDays.includes(todayName) ? todayName : activeDays[0];

  const [activeDay, setActiveDay]   = useState<DayOfWeek | null>(defaultDay ?? null);
  const [mounted, setMounted]       = useState(false);
  const [localTzAbbr, setLocalTzAbbr] = useState("");

  useEffect(() => {
    setMounted(true);
    setLocalTzAbbr(getLocalTzAbbr());
    const today = JS_DAY_TO_NAME[new Date().getDay()];
    if (activeDays.includes(today)) setActiveDay(today);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (schedule.length === 0) {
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
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-white mb-2">No schedule yet</h3>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
          Check back soon — the team is putting together their streaming schedule.
        </p>
      </div>
    );
  }

  const entries = activeDay ? (byDay[activeDay] ?? []) : [];

  return (
    <div>
      {/* Day tab pills */}
      <div className="flex flex-wrap gap-2 mb-3">
        {activeDays.map(day => {
          const isActive = day === activeDay;
          const isToday  = mounted && day === JS_DAY_TO_NAME[new Date().getDay()];
          return (
            <button
              key={day}
              onClick={() => setActiveDay(day)}
              className="relative px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
              style={
                isActive
                  ? {
                      background: DAY_ACCENTS[day].replace("0.7", "0.18"),
                      border: `1px solid ${DAY_ACCENTS[day]}`,
                      color: "#fff",
                      boxShadow: `0 0 12px ${DAY_ACCENTS[day].replace("0.7", "0.25")}`,
                    }
                  : {
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      color: "rgba(255,255,255,0.45)",
                    }
              }
            >
              {day}
              {isToday && (
                <span
                  className="absolute -top-1 -right-1 w-2 h-2 rounded-full"
                  style={{ background: DAY_ACCENTS[day] }}
                  title="Today"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* No-streams-today notice */}
      {mounted && (() => {
        const today = JS_DAY_TO_NAME[new Date().getDay()];
        if (activeDays.includes(today)) return null;
        const todayIdx = DAYS.indexOf(today);
        const next = [...Array(7)].map((_, i) => DAYS[(todayIdx + 1 + i) % 7]).find(d => activeDays.includes(d));
        return (
          <div className="flex items-center gap-2.5 mb-4 px-3 py-2.5 rounded-xl" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <svg className="w-4 h-4 flex-shrink-0" style={{ color: "rgba(255,255,255,0.30)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
              No streams today
              {next && <> — next up: <button onClick={() => setActiveDay(next)} className="underline underline-offset-2 hover:opacity-80 transition-opacity">{next}</button></>}
            </p>
          </div>
        );
      })()}

      {/* Timezone notice */}
      {mounted && localTzAbbr && (
        <p className="text-xs mb-6" style={{ color: "rgba(255,255,255,0.28)" }}>
          Times shown in your local timezone ({localTzAbbr})
        </p>
      )}

      {/* Active day header */}
      {activeDay && (
        <div className="flex items-center gap-4 mb-6">
          <div className="w-1.5 h-8 rounded-full" style={{ background: DAY_ACCENTS[activeDay] }} />
          <h2 className="text-xl font-bold text-white">{activeDay}</h2>
          <span className="text-sm" style={{ color: "rgba(255,255,255,0.30)" }}>
            {entries.length} stream{entries.length !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* Entry cards */}
      <div className="flex flex-col gap-3">
        {entries.map(entry => {
          const streamer = streamersMap[entry.streamer_id];
          const initials = streamer?.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() ?? "?";

          return (
            <div
              key={entry.id}
              className="relative overflow-hidden rounded-2xl p-5"
              style={{
                background: "linear-gradient(145deg, rgba(255,255,255,0.055) 0%, rgba(255,255,255,0.018) 100%)",
                border: "1px solid rgba(255,255,255,0.09)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07)",
              }}
            >
              <div className="flex items-center gap-4">
                {streamer?.avatar_url ? (
                  <div className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                    <Image src={streamer.avatar_url} alt={streamer.name} fill className="object-cover" sizes="48px" />
                  </div>
                ) : (
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.5), rgba(91,33,182,0.5))", color: "rgba(255,255,255,0.85)" }}
                  >
                    {initials}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="min-w-0">
                      <p className="text-white font-semibold text-lg leading-snug truncate">
                        {streamer?.name ?? "Unknown"}
                      </p>
                      {entry.notes && (
                        <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.40)" }}>{entry.notes}</p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {entry.platforms.map(p => (
                        <PlatformBadge key={p} platform={p} url={streamer ? getPlatformUrl(streamer, p) : null} />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mt-2">
                    <svg className="w-4 h-4 flex-shrink-0" style={{ color: "rgba(255,255,255,0.30)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <TimeDisplay entry={entry} mounted={mounted} localTzAbbr={localTzAbbr} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
