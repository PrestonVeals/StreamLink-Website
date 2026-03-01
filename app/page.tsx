import Link from "next/link";
import { getStreamerCount, getActiveAnnouncements, getSetting, getFeaturedStreamers, getAllStreamers } from "@/lib/db";
import type { Announcement, Streamer } from "@/lib/db";
import { getLiveUsernames, extractTwitchLogin } from "@/lib/twitch";
import StreamerCard from "@/components/StreamerCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let streamerCount = 0;
  let announcements: Announcement[] = [];
  let discordUrl = "";
  let featured: Streamer[] = [];
  let liveIds = new Set<number>();
  let liveStreamers: Streamer[] = [];
  try {
    streamerCount = getStreamerCount();
    announcements = getActiveAnnouncements();
    discordUrl = getSetting("discord_url") ?? "";
    const allStreamers = getAllStreamers();
    featured = getFeaturedStreamers();
    // Get live status for all streamers
    const allLogins = allStreamers.map(s => extractTwitchLogin(s.twitch_url)).filter(Boolean) as string[];
    if (allLogins.length > 0) {
      const liveSet = await getLiveUsernames(allLogins);
      liveIds = new Set(allStreamers.filter(s => { const l = extractTwitchLogin(s.twitch_url); return l && liveSet.has(l); }).map(s => s.id));
      liveStreamers = allStreamers.filter(s => liveIds.has(s.id));
    }
  } catch {
    streamerCount = 0;
  }

  return (
    <div className="flex flex-col">
      {/* ── Hero ──────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden px-4">
        {/* Layered background blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute animate-blob"
            style={{
              top: "15%",
              left: "20%",
              width: "520px",
              height: "520px",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(124,58,237,0.22) 0%, transparent 70%)",
              filter: "blur(60px)",
            }}
          />
          <div
            className="absolute animate-blob"
            style={{
              bottom: "20%",
              right: "15%",
              width: "420px",
              height: "420px",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(91,33,182,0.18) 0%, transparent 70%)",
              filter: "blur(70px)",
              animationDelay: "3s",
            }}
          />
          <div
            className="absolute"
            style={{
              top: "50%",
              left: "50%",
              transform: "translate(-50%,-50%)",
              width: "700px",
              height: "700px",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(109,40,217,0.08) 0%, transparent 65%)",
              filter: "blur(80px)",
            }}
          />
        </div>

        {/* Dot grid */}
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Content */}
        <div className="relative z-10 text-center max-w-4xl mx-auto">
          {/* Headline */}
          <h1 className="font-extrabold mb-6 leading-[1.05] tracking-tight">
            <span
              className="block text-5xl sm:text-6xl md:text-7xl"
              style={{
                background: "linear-gradient(to bottom, #ffffff 0%, rgba(255,255,255,0.75) 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              One Team.
            </span>
            <span
              className="block text-5xl sm:text-6xl md:text-7xl mt-1"
              style={{
                background: "linear-gradient(135deg, #c4b5fd 0%, #8b5cf6 40%, #7c3aed 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                filter: "drop-shadow(0 0 30px rgba(139,92,246,0.35))",
              }}
            >
              Every Game.
            </span>
          </h1>

          <p
            className="text-lg sm:text-xl max-w-2xl mx-auto mb-12 leading-relaxed"
            style={{ color: "rgba(255,255,255,0.50)" }}
          >
            StreamLink is a multi-game stream team — a crew of creators and players
            building something real together, starting casual and growing with intention.
          </p>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/streamers" className="btn-primary text-base px-8 py-3.5">
              Meet the Team
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <Link href="/about" className="btn-secondary text-base px-8 py-3.5">
              Learn More
            </Link>
          </div>
        </div>

        {/* Scroll cue */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          style={{ color: "rgba(255,255,255,0.20)" }}
        >
          <span className="text-[10px] tracking-[0.2em] uppercase">Scroll</span>
          <div
            className="w-px h-8"
            style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0.25), transparent)" }}
          />
        </div>
      </section>

      {/* ── Now Live Strip ────────────────────────────── */}
      {liveStreamers.length > 0 && (
        <section className="px-4 pt-8 relative z-10">
          <div className="max-w-5xl mx-auto">
            <div
              className="relative overflow-hidden rounded-2xl px-5 py-4 flex items-center gap-4 flex-wrap"
              style={{
                background: "linear-gradient(135deg, rgba(239,68,68,0.12) 0%, rgba(239,68,68,0.05) 100%)",
                border: "1px solid rgba(239,68,68,0.28)",
                boxShadow: "0 0 30px rgba(239,68,68,0.06), inset 0 1px 0 rgba(239,68,68,0.12)",
              }}
            >
              {/* Glow */}
              <div
                className="absolute -top-8 -left-8 w-32 h-32 rounded-full pointer-events-none"
                style={{ background: "radial-gradient(circle, rgba(239,68,68,0.2) 0%, transparent 70%)", filter: "blur(20px)" }}
              />
              <div className="relative flex items-center gap-2.5 flex-shrink-0">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: "rgba(252,165,165,0.9)" }} />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ background: "rgba(239,68,68,1)" }} />
                </span>
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "rgba(252,165,165,0.9)" }}>Live Now</span>
              </div>
              <div className="relative flex flex-wrap gap-2">
                {liveStreamers.map(s => (
                  <Link
                    key={s.id}
                    href="/streamers"
                    className="text-sm font-medium px-3 py-1 rounded-lg transition-colors"
                    style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.25)", color: "rgba(252,165,165,0.95)" }}
                  >
                    {s.name}
                  </Link>
                ))}
              </div>
              <Link
                href="/streamers"
                className="relative ml-auto text-xs font-medium flex-shrink-0 transition-colors"
                style={{ color: "rgba(252,165,165,0.55)" }}
              >
                View roster →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── Announcements ─────────────────────────────── */}
      {announcements.length > 0 && (
        <section className="px-4 -mt-6 relative z-10">
          <div className="max-w-5xl mx-auto flex flex-col gap-4">
            {announcements.map((a) => {
              const cfg = {
                info:   { accent: "rgba(59,130,246,",  label: "Info",   icon: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
                update: { accent: "rgba(139,92,246,",  label: "Update", icon: "M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" },
                event:  { accent: "rgba(16,185,129,",  label: "Event",  icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" },
              }[a.type];
              return (
                <div
                  key={a.id}
                  className="relative overflow-hidden rounded-2xl p-6 sm:p-8"
                  style={{
                    background: `linear-gradient(135deg, ${cfg.accent}0.13) 0%, rgba(255,255,255,0.03) 100%)`,
                    border: `1px solid ${cfg.accent}0.28)`,
                    boxShadow: `0 0 40px ${cfg.accent}0.08), inset 0 1px 0 ${cfg.accent}0.12)`,
                  }}
                >
                  {/* Glow blob */}
                  <div
                    className="absolute -top-10 -right-10 w-40 h-40 rounded-full pointer-events-none"
                    style={{ background: `radial-gradient(circle, ${cfg.accent}0.18) 0%, transparent 70%)`, filter: "blur(30px)" }}
                  />
                  <div className="relative flex items-start gap-5">
                    {/* Icon */}
                    <div
                      className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl"
                      style={{ background: `${cfg.accent}0.15)`, border: `1px solid ${cfg.accent}0.30)` }}
                    >
                      <svg className="w-6 h-6" style={{ color: `${cfg.accent}0.90)` }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={cfg.icon} />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      {/* Label + pulsing dot */}
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-widest"
                          style={{ background: `${cfg.accent}0.15)`, color: `${cfg.accent}0.90)` }}
                        >
                          {cfg.label}
                        </span>
                        <span className="relative flex h-2 w-2">
                          <span
                            className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                            style={{ background: `${cfg.accent}0.8)` }}
                          />
                          <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: `${cfg.accent}1)` }} />
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 leading-snug">{a.title}</h3>
                      <p className="text-base leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>{a.body}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Discord CTA ───────────────────────────────── */}
      {discordUrl && (
        <section className="py-10 px-4">
          <div className="max-w-5xl mx-auto">
            <a
              href={discordUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex flex-col sm:flex-row items-center justify-between gap-6 overflow-hidden rounded-2xl p-6 sm:p-8 transition-all duration-300 hover:-translate-y-0.5"
              style={{
                background: "linear-gradient(135deg, rgba(88,101,242,0.18) 0%, rgba(88,101,242,0.08) 60%, rgba(255,255,255,0.03) 100%)",
                border: "1px solid rgba(88,101,242,0.35)",
                boxShadow: "0 0 40px rgba(88,101,242,0.08), inset 0 1px 0 rgba(88,101,242,0.18)",
                textDecoration: "none",
              }}
            >
              {/* Glow */}
              <div
                className="absolute -top-10 -left-10 w-48 h-48 rounded-full pointer-events-none opacity-40"
                style={{ background: "radial-gradient(circle, rgba(88,101,242,0.4) 0%, transparent 70%)", filter: "blur(30px)" }}
              />
              <div className="relative flex items-center gap-5">
                {/* Discord logo */}
                <div
                  className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: "rgba(88,101,242,0.20)", border: "1px solid rgba(88,101,242,0.35)" }}
                >
                  <svg className="w-6 h-6" style={{ color: "rgba(148,157,255,0.95)" }} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.042.032.055a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-white text-lg leading-snug">Join our Discord</p>
                  <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.45)" }}>Chat with the team, stay updated, and hang out.</p>
                </div>
              </div>
              <div
                className="relative flex-shrink-0 flex items-center gap-2 font-semibold text-sm px-5 py-2.5 rounded-xl transition-all duration-200 group-hover:scale-105"
                style={{
                  background: "rgba(88,101,242,0.22)",
                  border: "1px solid rgba(88,101,242,0.40)",
                  color: "rgba(148,157,255,0.95)",
                }}
              >
                Join Server
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
            </a>
          </div>
        </section>
      )}

      {/* ── Support / Donate ──────────────────────────── */}
      <section className="px-4 pb-4">
        <div className="max-w-5xl mx-auto">
          <a
            href="https://paypal.me/TeamStreamLink"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col sm:flex-row items-center justify-between gap-6 overflow-hidden rounded-2xl p-6 sm:p-8 transition-all duration-300 hover:-translate-y-0.5"
            style={{
              background: "linear-gradient(135deg, rgba(245,158,11,0.10) 0%, rgba(245,158,11,0.04) 60%, rgba(255,255,255,0.02) 100%)",
              border: "1px solid rgba(245,158,11,0.25)",
              boxShadow: "0 0 40px rgba(245,158,11,0.06), inset 0 1px 0 rgba(245,158,11,0.12)",
              textDecoration: "none",
            }}
          >
            {/* Glow */}
            <div
              className="absolute -top-10 -left-10 w-48 h-48 rounded-full pointer-events-none opacity-40"
              style={{ background: "radial-gradient(circle, rgba(245,158,11,0.35) 0%, transparent 70%)", filter: "blur(30px)" }}
            />
            <div className="relative flex items-center gap-5">
              {/* Heart icon */}
              <div
                className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.30)" }}
              >
                <svg className="w-6 h-6" style={{ color: "rgba(251,191,36,0.95)" }} fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402C1 4.049 3.01 2 5.6 2c1.876 0 3.497 1.034 4.4 2.595C10.903 3.034 12.524 2 14.4 2 16.99 2 19 4.049 19 7.191c0 4.105-5.37 8.863-11 14.402z" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-white text-lg leading-snug">Support StreamLink</p>
                <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.45)" }}>
                  Every contribution helps us grow the team and keep the lights on. Thank you — seriously.
                </p>
              </div>
            </div>
            <div
              className="relative flex-shrink-0 flex items-center gap-2 font-semibold text-sm px-5 py-2.5 rounded-xl transition-all duration-200 group-hover:scale-105"
              style={{
                background: "rgba(245,158,11,0.15)",
                border: "1px solid rgba(245,158,11,0.35)",
                color: "rgba(251,191,36,0.95)",
              }}
            >
              Donate via PayPal
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </div>
          </a>
        </div>
      </section>

      {/* ── Featured Streamers ────────────────────────── */}
      {featured.length > 0 && (
        <section className="py-10 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] uppercase mb-1" style={{ color: "rgba(167,139,250,0.65)" }}>StreamLink</p>
                <h2 className="text-2xl font-bold text-white">Featured Members</h2>
              </div>
              <Link href="/streamers" className="text-sm font-medium transition-colors" style={{ color: "rgba(167,139,250,0.7)" }}>
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featured.map((s) => (
                <StreamerCard key={s.id} streamer={s} isLive={liveIds.has(s.id)} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Stats ─────────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              {
                value: streamerCount.toString(),
                label: "Members",
                sub: "on the roster",
                icon: (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                ),
              },
              {
                value: "6+",
                label: "Platforms",
                sub: "where we stream",
                icon: (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.36a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                  </svg>
                ),
              },
              {
                value: "One",
                label: "Team",
                sub: "built to grow",
                icon: (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                ),
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: "linear-gradient(145deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
                  border: "1px solid rgba(255,255,255,0.09)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07), 0 4px 20px rgba(0,0,0,0.3)",
                }}
              >
                <div
                  className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background: "radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)",
                    transform: "translate(30%, -30%)",
                  }}
                />
                <div className="relative">
                  <div
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl mb-4"
                    style={{
                      background: "rgba(124,58,237,0.18)",
                      border: "1px solid rgba(139,92,246,0.20)",
                      color: "rgba(196,181,253,0.9)",
                    }}
                  >
                    {stat.icon}
                  </div>
                  <div
                    className="text-4xl font-extrabold mb-0.5 tracking-tight"
                    style={{
                      background: "linear-gradient(to bottom, #fff, rgba(255,255,255,0.7))",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.65)" }}>
                    {stat.label}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.28)" }}>
                    {stat.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── About strip ───────────────────────────────── */}
      <section className="py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <div
            className="relative overflow-hidden rounded-2xl p-8 sm:p-12"
            style={{
              background: "linear-gradient(145deg, rgba(124,58,237,0.10) 0%, rgba(91,33,182,0.06) 50%, rgba(255,255,255,0.03) 100%)",
              border: "1px solid rgba(139,92,246,0.20)",
              boxShadow: "inset 0 1px 0 rgba(167,139,250,0.10)",
            }}
          >
            {/* Decorative circle */}
            <div
              className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none"
              style={{ background: "radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)", filter: "blur(30px)" }}
            />

            <div className="relative grid md:grid-cols-2 gap-10 items-center">
              <div>
                <h2
                  className="text-3xl sm:text-4xl font-bold mb-5 leading-tight"
                  style={{
                    background: "linear-gradient(to right, #ffffff, #c4b5fd)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  Who We Are
                </h2>
                <p className="leading-relaxed mb-4" style={{ color: "rgba(255,255,255,0.55)" }}>
                  StreamLink is a multi-game stream team — a crew of creators and players
                  who are in it together. Not a directory. Not a brand. A team.
                </p>
                <p className="leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>
                  We started casual and we&apos;re growing into something real. Every member
                  brings something to the roster — whether they stream, play, or both.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Casual Roots", sub: "where we started", bg: "rgba(139,92,246,0.12)", border: "rgba(139,92,246,0.22)", text: "rgba(196,181,253,0.9)" },
                  { label: "Growth Minded", sub: "always building", bg: "rgba(99,102,241,0.12)", border: "rgba(99,102,241,0.22)", text: "rgba(165,180,252,0.9)" },
                  { label: "Creator-Led", sub: "streamers at the core", bg: "rgba(124,58,237,0.12)", border: "rgba(124,58,237,0.22)", text: "rgba(216,180,254,0.9)" },
                  { label: "Multi-Game", sub: "no single title", bg: "rgba(91,33,182,0.12)", border: "rgba(91,33,182,0.22)", text: "rgba(233,213,255,0.9)" },
                ].map((p) => (
                  <div
                    key={p.label}
                    className="rounded-xl p-4 text-sm font-semibold"
                    style={{ background: p.bg, border: `1px solid ${p.border}`, color: p.text }}
                  >
                    {p.label}
                    <div className="text-xs font-normal mt-0.5" style={{ color: "rgba(255,255,255,0.30)" }}>{p.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div
            className="relative overflow-hidden rounded-2xl p-8 sm:p-12"
            style={{
              background: "linear-gradient(145deg, rgba(124,58,237,0.14) 0%, rgba(91,33,182,0.08) 100%)",
              border: "1px solid rgba(139,92,246,0.25)",
              boxShadow: "inset 0 1px 0 rgba(167,139,250,0.12), 0 20px 60px rgba(124,58,237,0.10)",
            }}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "radial-gradient(circle at 50% 0%, rgba(139,92,246,0.15) 0%, transparent 60%)",
              }}
            />
            <div className="relative">
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                Ready to meet the team?
              </h2>
              <p className="mb-8" style={{ color: "rgba(255,255,255,0.45)" }}>
                See who&apos;s on the roster and find your people.
              </p>
              <Link href="/streamers" className="btn-primary px-10 py-3.5">
                View the Roster
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
