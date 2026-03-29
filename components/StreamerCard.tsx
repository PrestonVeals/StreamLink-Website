"use client";

import Image from "next/image";

interface Streamer {
  id: number;
  name: string;
  avatar_url: string | null;
  description: string | null;
  twitch_url: string | null;
  kick_url: string | null;
  youtube_url: string | null;
  twitter_url: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  tiktok_url: string | null;
  tags: string | null;
}

function TwitchIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
    </svg>
  );
}

function KickIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M2 2h20v20H2V2zm3 3v14h4v-4l3 4h5l-4-5.5L17 8h-5l-3 4V5H5z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function TwitterIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  );
}

const platformConfig = [
  {
    key: "twitch_url",
    label: "Twitch",
    icon: TwitchIcon,
    hoverStyle: { background: "#9147FF", color: "white", boxShadow: "0 0 16px rgba(145,71,255,0.5)" },
  },
  {
    key: "kick_url",
    label: "Kick",
    icon: KickIcon,
    hoverStyle: { background: "#53FC18", color: "#000", boxShadow: "0 0 16px rgba(83,252,24,0.4)" },
  },
  {
    key: "youtube_url",
    label: "YouTube",
    icon: YouTubeIcon,
    hoverStyle: { background: "#FF0000", color: "white", boxShadow: "0 0 16px rgba(255,0,0,0.45)" },
  },
  {
    key: "twitter_url",
    label: "X / Twitter",
    icon: TwitterIcon,
    hoverStyle: { background: "#1a1a1a", color: "white", boxShadow: "0 0 16px rgba(255,255,255,0.15)" },
  },
  {
    key: "facebook_url",
    label: "Facebook",
    icon: FacebookIcon,
    hoverStyle: { background: "#1877F2", color: "white", boxShadow: "0 0 16px rgba(24,119,242,0.5)" },
  },
  {
    key: "instagram_url",
    label: "Instagram",
    icon: InstagramIcon,
    hoverStyle: { background: "linear-gradient(135deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)", color: "white", boxShadow: "0 0 16px rgba(225,48,108,0.5)" },
  },
  {
    key: "tiktok_url",
    label: "TikTok",
    icon: TikTokIcon,
    hoverStyle: { background: "#010101", color: "white", boxShadow: "0 0 16px rgba(255,0,80,0.4)" },
  },
] as const;

interface StreamerCardProps {
  streamer: Streamer;
  isLive?: boolean;
  isUpcoming?: boolean;
}

export default function StreamerCard({ streamer, isLive, isUpcoming }: StreamerCardProps) {
  const tags: string[] = streamer.tags ? JSON.parse(streamer.tags) : [];
  const initials = streamer.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const activePlatforms = platformConfig.filter(
    (p) => streamer[p.key as keyof Streamer]
  );

  return (
    <div className="streamer-card group">
      {/* Radial glow on hover */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: "radial-gradient(circle at 50% -10%, rgba(124,58,237,0.18) 0%, transparent 65%)",
        }}
      />
      {/* Top edge shimmer */}
      <div
        className="absolute top-0 left-10 right-10 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: "linear-gradient(to right, transparent, rgba(167,139,250,0.7), transparent)",
        }}
      />

      <div className="relative p-8 flex flex-col gap-5 h-full">
        {/* Avatar + Name — centered at top */}
        <div className="flex flex-col items-center text-center gap-3">
          <div className="relative flex-shrink-0">
            {streamer.avatar_url ? (
              <div
                className="relative w-24 h-24 rounded-2xl overflow-hidden transition-all duration-400"
                style={{ boxShadow: "0 0 0 2px rgba(255,255,255,0.10)" }}
              >
                <Image
                  src={streamer.avatar_url}
                  alt={streamer.name}
                  fill
                  className="object-cover"
                  sizes="96px"
                />
              </div>
            ) : (
              <div
                className="w-24 h-24 rounded-2xl flex items-center justify-center text-white font-bold text-3xl select-none transition-all duration-400"
                style={{
                  background: "linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)",
                  boxShadow: "0 0 0 2px rgba(124,58,237,0.3), 0 4px 16px rgba(124,58,237,0.2)",
                }}
              >
                {initials}
              </div>
            )}
            {isLive && (
              <span
                className="absolute -top-1.5 -right-1.5 flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white"
                style={{ background: "rgba(239,68,68,0.92)", boxShadow: "0 0 10px rgba(239,68,68,0.55)" }}
              >
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
                </span>
                LIVE
              </span>
            )}
            {isUpcoming && (
              <span
                className="absolute -top-1.5 -right-1.5 flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider"
                style={{ background: "rgba(245,158,11,0.90)", color: "#000", boxShadow: "0 0 10px rgba(245,158,11,0.45)" }}
              >
                <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                SOON
              </span>
            )}
          </div>
          <div>
            <h3 className="text-white font-bold text-lg leading-snug group-hover:text-violet-100 transition-colors duration-300">
              {streamer.name}
            </h3>
            {activePlatforms.length > 0 && (
              <p className="text-white/30 text-xs mt-1 tracking-wide">
                {activePlatforms.map((p) => p.label).join(" · ")}
              </p>
            )}
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }} />

        {/* Description — full text, no clamp */}
        {streamer.description && (
          <p className="text-white/50 text-sm leading-relaxed group-hover:text-white/65 transition-colors duration-300">
            {streamer.description}
          </p>
        )}

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span key={tag} className="tag-badge">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Platform links — pinned to bottom */}
        {activePlatforms.length > 0 && (
          <div className="flex items-center gap-2 mt-auto">
            {activePlatforms.map(({ key, label, icon: Icon, hoverStyle }) => {
              const url = streamer[key as keyof Streamer] as string;
              return (
                <PlatformLink
                  key={key}
                  href={url}
                  label={label}
                  hoverStyle={hoverStyle}
                >
                  <Icon />
                </PlatformLink>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function PlatformLink({
  href,
  label,
  hoverStyle,
  children,
}: {
  href: string;
  label: string;
  hoverStyle: Record<string, string>;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="platform-icon-btn"
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        Object.assign(el.style, hoverStyle);
        el.style.transform = "translateY(-2px) scale(1.12)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.background = "rgba(255,255,255,0.07)";
        el.style.color = "rgba(255,255,255,0.40)";
        el.style.boxShadow = "none";
        el.style.transform = "";
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: "2rem",
        height: "2rem",
        borderRadius: "0.5rem",
        background: "rgba(255,255,255,0.07)",
        color: "rgba(255,255,255,0.40)",
        transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
      }}
    >
      {children}
    </a>
  );
}
