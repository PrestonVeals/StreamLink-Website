import type { Metadata } from "next";
import { getAllTeamMembers } from "@/lib/db";
import type { TeamMember } from "@/lib/db";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Our Team — StreamLink",
  description: "Meet the staff and volunteers who keep StreamLink running — the people behind the team.",
};

export const dynamic = "force-dynamic";

function MemberCard({ member }: { member: TeamMember }) {
  const initials = member.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="glass-card p-6 flex flex-col items-center text-center transition-all duration-300 hover:-translate-y-1"
      style={{ minHeight: "280px" }}
    >
      {/* Avatar */}
      <div className="mb-4">
        {member.avatar_url ? (
          <div className="relative w-20 h-20 rounded-full overflow-hidden ring-2 ring-purple-500/30">
            <Image src={member.avatar_url} alt={member.name} fill className="object-cover" sizes="80px" />
          </div>
        ) : (
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center text-white text-2xl font-bold ring-2 ring-purple-500/30">
            {initials}
          </div>
        )}
      </div>

      {/* Name & role */}
      <h3 className="text-white font-semibold text-lg leading-tight mb-1">{member.name}</h3>
      <p className="text-purple-300/80 text-sm font-medium mb-3">{member.role}</p>

      {/* Bio */}
      {member.bio && (
        <p className="text-white/50 text-sm leading-relaxed mb-4">{member.bio}</p>
      )}

      {/* Social link */}
      {member.social_url && (
        <a
          href={member.social_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
          Follow
        </a>
      )}
    </div>
  );
}

function SectionHeading({ title, count }: { title: string; count: number }) {
  return (
    <div className="flex items-center gap-4 mb-8">
      <h2 className="text-2xl font-bold text-white">{title}</h2>
      <span
        className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
        style={{ background: "rgba(139,92,246,0.20)", color: "rgba(196,181,253,0.9)", border: "1px solid rgba(139,92,246,0.25)" }}
      >
        {count}
      </span>
      <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
    </div>
  );
}

export default function TeamPage() {
  let members: TeamMember[] = [];
  try {
    members = getAllTeamMembers();
  } catch {
    members = [];
  }

  const staff = members.filter((m) => m.type === "staff");
  const volunteers = members.filter((m) => m.type === "volunteer");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {/* Page header */}
      <div className="mb-14 text-center">
        <h1
          className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-4 leading-tight"
          style={{
            background: "linear-gradient(135deg, #ffffff 0%, #c4b5fd 60%, #8b5cf6 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Our Team
        </h1>
        <p className="text-lg max-w-xl mx-auto" style={{ color: "rgba(255,255,255,0.45)" }}>
          The people behind StreamLink — the staff and volunteers who keep the team running.
        </p>
      </div>

      {members.length === 0 && (
        <div className="glass-card p-16 text-center" style={{ color: "rgba(255,255,255,0.35)" }}>
          <p className="text-lg">Team page coming soon.</p>
        </div>
      )}

      {/* Staff */}
      {staff.length > 0 && (
        <section className="mb-16">
          <SectionHeading title="Staff" count={staff.length} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {staff.map((m) => <MemberCard key={m.id} member={m} />)}
          </div>
        </section>
      )}

      {/* Volunteer Staff */}
      {volunteers.length > 0 && (
        <section>
          <SectionHeading title="Volunteer Staff" count={volunteers.length} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {volunteers.map((m) => <MemberCard key={m.id} member={m} />)}
          </div>
        </section>
      )}
    </div>
  );
}
