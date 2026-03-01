import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getAllSponsors } from "@/lib/db";
import type { SponsorTier } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sponsors — StreamLink",
  description: "The sponsors who support StreamLink and our community.",
};

const TIER_CONFIG: Record<SponsorTier, { label: string; color: string; desc: string }> = {
  gold:   { label: "Gold",   color: "rgba(251,191,36,", desc: "Our top-tier sponsors who make the biggest impact." },
  silver: { label: "Silver", color: "rgba(148,163,184,", desc: "Valued sponsors helping us grow and improve." },
  bronze: { label: "Bronze", color: "rgba(180,110,74,",  desc: "Community-level sponsors who believe in what we build." },
};

export default function SponsorsPage() {
  const sponsors = getAllSponsors();
  const tiers: SponsorTier[] = ["gold", "silver", "bronze"];
  const grouped = Object.fromEntries(
    tiers.map((t) => [t, sponsors.filter((s) => s.tier === t)])
  ) as Record<SponsorTier, typeof sponsors>;

  const hasAny = sponsors.length > 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">

      {/* Header */}
      <div className="text-center mb-12 sm:mb-20 relative">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(124,58,237,0.13) 0%, transparent 70%)" }} />
        <div className="relative">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase mb-5" style={{ color: "rgba(167,139,250,0.65)" }}>StreamLink</p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight tracking-tight mb-6" style={{ background: "linear-gradient(160deg, #ffffff 0%, #e9d5ff 45%, #a78bfa 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            Our Sponsors
          </h1>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: "rgba(255,255,255,0.45)" }}>
            A huge thank you to the sponsors who support StreamLink and the wider streaming community.
          </p>
        </div>
      </div>

      {hasAny ? (
        <div className="flex flex-col gap-16 mb-20">
          {tiers.map((tier) => {
            const list = grouped[tier];
            if (list.length === 0) return null;
            const cfg = TIER_CONFIG[tier];
            return (
              <div key={tier}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold" style={{ background: `${cfg.color}0.18)`, border: `1px solid ${cfg.color}0.30)`, color: `${cfg.color}0.90)` }}>
                    {cfg.label[0]}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">{cfg.label} Sponsors</h2>
                    <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>{cfg.desc}</p>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {list.map((sponsor) => {
                    const initials = sponsor.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
                    const card = (
                      <div key={sponsor.id} className="group relative overflow-hidden rounded-xl flex flex-col items-center justify-center gap-4 p-8 text-center transition-all duration-300 hover:-translate-y-0.5" style={{ background: "linear-gradient(145deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)", border: `1px solid ${cfg.color}0.20)`, minHeight: "200px" }}>
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none" style={{ background: `radial-gradient(circle at 50% 50%, ${cfg.color}0.08) 0%, transparent 70%)` }} />
                        {sponsor.logo_url ? (
                          <div className="relative w-24 h-16">
                            <Image src={sponsor.logo_url} alt={sponsor.name} fill className="object-contain" sizes="96px" />
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-xl flex items-center justify-center font-bold text-xl" style={{ background: `${cfg.color}0.15)`, color: `${cfg.color}0.85)` }}>
                            {initials}
                          </div>
                        )}
                        <p className="relative text-base font-semibold text-white">{sponsor.name}</p>
                      </div>
                    );
                    return sponsor.website_url ? (
                      <a key={sponsor.id} href={sponsor.website_url} target="_blank" rel="noopener noreferrer">{card}</a>
                    ) : card;
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl p-10 sm:p-20 text-center mb-12 sm:mb-20" style={{ background: "linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <p className="text-lg font-semibold text-white mb-2">Sponsors Coming Soon</p>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>We&apos;re looking for sponsors — check back soon.</p>
        </div>
      )}

      {/* CTA */}
      <div className="relative overflow-hidden rounded-2xl p-8 sm:p-12 text-center" style={{ background: "linear-gradient(145deg, rgba(124,58,237,0.12) 0%, rgba(91,33,182,0.06) 100%)", border: "1px solid rgba(139,92,246,0.22)", boxShadow: "inset 0 1px 0 rgba(167,139,250,0.10)" }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(circle at 50% 0%, rgba(124,58,237,0.14) 0%, transparent 60%)" }} />
        <div className="relative">
          <h2 className="text-2xl font-bold text-white mb-3">Want to sponsor StreamLink?</h2>
          <p className="mb-8" style={{ color: "rgba(255,255,255,0.40)" }}>Reach our growing community of streamers and viewers.</p>
          <Link href="mailto:contact@team-streamlink.org" className="btn-primary">Become a Sponsor</Link>
        </div>
      </div>

    </div>
  );
}
