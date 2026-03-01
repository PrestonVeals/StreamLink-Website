import Link from "next/link";
import type { Metadata } from "next";
import { getSetting } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us — StreamLink",
  description: "Learn about StreamLink — a community built for discovering content creators across Twitch, YouTube, TikTok, and more.",
};

const DEFAULTS = {
  about_heading: "Your Creators. All in One Place.",
  about_tagline: "Find creators you'll love.",
  about_mission: "We built StreamLink because finding great creators shouldn't be hard. Whether you're into gaming, art, music, or just about anything else — there's a creator out there for you. StreamLink brings them together in one place, with schedules, live status, and a community that has your back.",
  about_f1_title: "Discover",
  about_f1_desc: "Browse creators across every major platform. Find someone new to watch, follow their schedule, and never miss a stream.",
  about_f2_title: "Connect",
  about_f2_desc: "More than a directory — StreamLink is a community. Get involved, hang out, and be part of something bigger.",
  about_f3_title: "Grow",
  about_f3_desc: "For creators, StreamLink is a launchpad. Get in front of new audiences and grow alongside a community that supports you.",
};

function get(key: keyof typeof DEFAULTS): string {
  return getSetting(key) || DEFAULTS[key];
}

const featureIcons = [
  // Connect — people/team icon
  <svg key="1" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
  // Collaborate — chat/comms icon
  <svg key="2" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>,
  // Grow — trending up icon
  <svg key="3" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>,
];

const featureAccents = ["rgba(139,92,246,", "rgba(99,102,241,", "rgba(236,72,153,"];


export default function AboutPage() {
  const heading = get("about_heading");
  const tagline = get("about_tagline");
  const mission = get("about_mission");
  const features = [
    { title: get("about_f1_title"), desc: get("about_f1_desc") },
    { title: get("about_f2_title"), desc: get("about_f2_desc") },
    { title: get("about_f3_title"), desc: get("about_f3_desc") },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">

      {/* Hero */}
      <div className="text-center mb-24 relative">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(124,58,237,0.12) 0%, transparent 70%)" }} />
        <div className="relative">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase mb-5" style={{ color: "rgba(167,139,250,0.65)" }}>About Us</p>
          <h1 className="font-extrabold mb-6 leading-[1.05] tracking-tight">
            <span
              className="block text-4xl sm:text-5xl md:text-6xl"
              style={{
                background: "linear-gradient(to bottom, #ffffff 0%, rgba(255,255,255,0.75) 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Your Creators.
            </span>
            <span
              className="block text-4xl sm:text-5xl md:text-6xl mt-1"
              style={{
                background: "linear-gradient(135deg, #c4b5fd 0%, #8b5cf6 40%, #7c3aed 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                filter: "drop-shadow(0 0 30px rgba(139,92,246,0.35))",
              }}
            >
              All in One Place.
            </span>
          </h1>
          <p className="text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>
            {tagline}
          </p>
        </div>
      </div>

      {/* Mission */}
      <div className="relative overflow-hidden rounded-2xl p-8 sm:p-12 mb-20" style={{ background: "linear-gradient(145deg, rgba(124,58,237,0.10) 0%, rgba(255,255,255,0.03) 100%)", border: "1px solid rgba(139,92,246,0.22)", boxShadow: "inset 0 1px 0 rgba(167,139,250,0.10)" }}>
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(124,58,237,0.20) 0%, transparent 70%)", filter: "blur(30px)" }} />
        <div className="relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-5" style={{ background: "rgba(124,58,237,0.18)", border: "1px solid rgba(139,92,246,0.28)", color: "rgba(196,181,253,0.85)" }}>
            The Story
          </div>
          <p className="text-lg leading-relaxed max-w-3xl" style={{ color: "rgba(255,255,255,0.58)" }}>
            {mission}
          </p>
        </div>
      </div>

      {/* What We Do */}
      <div className="mb-20">
        <h2 className="text-2xl font-bold text-center mb-10" style={{ background: "linear-gradient(to right, #fff, #c4b5fd)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
          How We Roll
        </h2>
        <div className="grid sm:grid-cols-3 gap-5">
          {features.map((feature, i) => (
            <div key={i} className="group relative overflow-hidden rounded-2xl p-6 flex flex-col gap-4 transition-all duration-300 hover:-translate-y-1" style={{ background: "linear-gradient(145deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)", border: "1px solid rgba(255,255,255,0.09)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07)" }}>
              <div className="relative inline-flex items-center justify-center w-12 h-12 rounded-xl" style={{ background: `${featureAccents[i]}0.15)`, border: `1px solid ${featureAccents[i]}0.25)`, color: `${featureAccents[i]}0.85)` }}>
                {featureIcons[i]}
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="relative overflow-hidden rounded-2xl p-8 sm:p-12 text-center" style={{ background: "linear-gradient(145deg, rgba(124,58,237,0.12) 0%, rgba(91,33,182,0.06) 100%)", border: "1px solid rgba(139,92,246,0.22)", boxShadow: "inset 0 1px 0 rgba(167,139,250,0.10)" }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(circle at 50% 0%, rgba(124,58,237,0.14) 0%, transparent 60%)" }} />
        <div className="relative">
          <h2 className="text-2xl font-bold text-white mb-3">Ready to meet the team?</h2>
          <p className="mb-8" style={{ color: "rgba(255,255,255,0.40)" }}>Check out the roster and see who&apos;s repping StreamLink.</p>
          <Link href="/streamers" className="btn-primary px-10 py-3.5">
            View the Roster
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
          </Link>
        </div>
      </div>

    </div>
  );
}
