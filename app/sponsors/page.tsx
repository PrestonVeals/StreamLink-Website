import Image from "next/image";
import type { Metadata } from "next";
import { getAllSponsors } from "@/lib/db";
import type { SponsorTier } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sponsors — StreamLink",
  description: "The sponsors who support StreamLink and our community.",
};

const TIER_CONFIG: Record<
  SponsorTier,
  {
    label: string;
    color: string;   // rgb values only e.g. "251,191,36"
    desc: string;
    logoW: number;   // px width for Image
    logoH: number;   // px height for Image
    cols: string;    // tailwind grid class
    cardMin: string; // min-height
    badge: string;   // badge gradient
    initials: string; // initials text size
  }
> = {
  gold: {
    label: "Gold",
    color: "251,191,36",
    desc: "Our top-tier sponsors who make the biggest impact.",
    logoW: 200, logoH: 120,
    cols: "grid-cols-1 sm:grid-cols-2",
    cardMin: "min-h-[260px]",
    badge: "linear-gradient(135deg, #fbbf24, #f59e0b)",
    initials: "text-5xl",
  },
  silver: {
    label: "Silver",
    color: "148,163,184",
    desc: "Valued sponsors helping us grow and improve.",
    logoW: 160, logoH: 96,
    cols: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    cardMin: "min-h-[220px]",
    badge: "linear-gradient(135deg, #94a3b8, #64748b)",
    initials: "text-4xl",
  },
  bronze: {
    label: "Bronze",
    color: "180,110,74",
    desc: "Community-level sponsors who believe in what we build.",
    logoW: 128, logoH: 80,
    cols: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    cardMin: "min-h-[200px]",
    badge: "linear-gradient(135deg, #b46e4a, #92400e)",
    initials: "text-3xl",
  },
};

const TIER_ICONS: Record<SponsorTier, string> = {
  gold:   "★",
  silver: "◆",
  bronze: "●",
};

export default function SponsorsPage() {
  const sponsors = getAllSponsors();
  const tiers: SponsorTier[] = ["gold", "silver", "bronze"];
  const grouped = Object.fromEntries(
    tiers.map((t) => [t, sponsors.filter((s) => s.tier === t)])
  ) as Record<SponsorTier, typeof sponsors>;

  const hasAny = sponsors.length > 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">

      {/* Header */}
      <div className="text-center mb-16 sm:mb-24 relative">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(124,58,237,0.13) 0%, transparent 70%)" }} />
        <div className="relative">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase mb-5" style={{ color: "rgba(167,139,250,0.65)" }}>StreamLink</p>
          <h1
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight tracking-tight mb-6"
            style={{ background: "linear-gradient(160deg, #ffffff 0%, #e9d5ff 45%, #a78bfa 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}
          >
            Our Sponsors
          </h1>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: "rgba(255,255,255,0.45)" }}>
            A huge thank you to the sponsors who support StreamLink and the wider streaming community.
          </p>
        </div>
      </div>

      {hasAny ? (
        <div className="flex flex-col gap-20 mb-24">
          {tiers.map((tier) => {
            const list = grouped[tier];
            if (list.length === 0) return null;
            const cfg = TIER_CONFIG[tier];
            const rgb = cfg.color;

            return (
              <div key={tier}>
                {/* Tier header */}
                <div className="flex items-center gap-4 mb-8">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold text-white shadow-lg flex-shrink-0"
                    style={{ background: cfg.badge }}
                  >
                    {TIER_ICONS[tier]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-xl font-bold text-white">{cfg.label} Sponsors</h2>
                    <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>{cfg.desc}</p>
                  </div>
                  <div
                    className="hidden sm:block h-px flex-1 max-w-xs"
                    style={{ background: `linear-gradient(to right, rgba(${rgb},0.25), transparent)` }}
                  />
                </div>

                {/* Cards grid */}
                <div className={`grid ${cfg.cols} gap-5`}>
                  {list.map((sponsor) => {
                    const initials = sponsor.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

                    const cardInner = (
                      <div
                        className={`group relative overflow-hidden rounded-2xl flex flex-col items-center gap-5 px-10 py-8 text-center transition-all duration-300 hover:-translate-y-1 ${cfg.cardMin}`}
                        style={{
                          background: "linear-gradient(145deg, rgba(255,255,255,0.055) 0%, rgba(255,255,255,0.02) 100%)",
                          border: `1px solid rgba(${rgb},0.22)`,
                        }}
                      >
                        {/* Radial hover glow */}
                        <div
                          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                          style={{ background: `radial-gradient(circle at 50% 30%, rgba(${rgb},0.10) 0%, transparent 65%)` }}
                        />
                        {/* Top edge shimmer */}
                        <div
                          className="absolute top-0 left-8 right-8 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                          style={{ background: `linear-gradient(to right, transparent, rgba(${rgb},0.60), transparent)` }}
                        />

                        {/* Logo */}
                        <div className="relative flex-shrink-0">
                          {sponsor.logo_url ? (
                            <div
                              className="relative transition-all duration-400 group-hover:scale-105"
                              style={{ width: cfg.logoW, height: cfg.logoH }}
                            >
                              <Image
                                src={sponsor.logo_url}
                                alt={sponsor.name}
                                fill
                                className="object-contain drop-shadow-lg"
                                sizes={`${cfg.logoW}px`}
                              />
                            </div>
                          ) : (
                            <div
                              className={`flex items-center justify-center rounded-2xl font-extrabold text-white select-none transition-all duration-400 group-hover:scale-105 ${cfg.initials}`}
                              style={{
                                width: cfg.logoW,
                                height: cfg.logoH,
                                background: `linear-gradient(135deg, rgba(${rgb},0.20) 0%, rgba(${rgb},0.08) 100%)`,
                                border: `1px solid rgba(${rgb},0.30)`,
                                color: `rgba(${rgb},0.90)`,
                                textShadow: `0 0 32px rgba(${rgb},0.5)`,
                              }}
                            >
                              {initials}
                            </div>
                          )}
                        </div>

                        {/* Name */}
                        <p
                          className="relative text-base font-bold text-white group-hover:text-violet-100 transition-colors duration-300 leading-snug"
                        >
                          {sponsor.name}
                        </p>

                        {/* Description */}
                        {sponsor.description && (
                          <p
                            className="relative text-sm leading-snug text-center w-full"
                            style={{ color: "rgba(255,255,255,0.50)" }}
                          >
                            {sponsor.description}
                          </p>
                        )}

                        {/* Visit button */}
                        {sponsor.website_url && (
                          <span
                            className="relative inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 mt-auto"
                            style={{
                              background: `rgba(${rgb},0.12)`,
                              border: `1px solid rgba(${rgb},0.25)`,
                              color: `rgba(${rgb},0.90)`,
                            }}
                          >
                            Visit Website
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </span>
                        )}
                      </div>
                    );

                    return sponsor.website_url ? (
                      <a
                        key={sponsor.id}
                        href={sponsor.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block"
                      >
                        {cardInner}
                      </a>
                    ) : (
                      <div key={sponsor.id}>{cardInner}</div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className="rounded-2xl p-10 sm:p-20 text-center mb-16"
          style={{
            background: "linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <p className="text-lg font-semibold text-white mb-2">Sponsors Coming Soon</p>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>We&apos;re looking for sponsors — check back soon.</p>
        </div>
      )}

      {/* CTA */}
      <div
        className="relative overflow-hidden rounded-2xl p-8 sm:p-12 text-center"
        style={{
          background: "linear-gradient(145deg, rgba(124,58,237,0.12) 0%, rgba(91,33,182,0.06) 100%)",
          border: "1px solid rgba(139,92,246,0.22)",
          boxShadow: "inset 0 1px 0 rgba(167,139,250,0.10)",
        }}
      >
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(circle at 50% 0%, rgba(124,58,237,0.14) 0%, transparent 60%)" }} />
        <div className="relative">
          <h2 className="text-2xl font-bold text-white mb-3">Want to sponsor StreamLink?</h2>
          <p className="mb-8" style={{ color: "rgba(255,255,255,0.40)" }}>Reach our growing community of streamers and viewers.</p>
          <a href="mailto:contact@team-streamlink.org" className="btn-primary">Become a Sponsor</a>
        </div>
      </div>

    </div>
  );
}
