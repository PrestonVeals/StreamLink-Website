import type { Metadata } from "next";
import { getAllGameServers } from "@/lib/db";
import type { GameServer } from "@/lib/db";

export const metadata: Metadata = {
  title: "Game Servers — StreamLink",
  description: "Join the StreamLink community game servers. Find connection info and server status all in one place.",
};

export const dynamic = "force-dynamic";

type AnyStatus = "online" | "offline" | "maintenance" | "restarting";

const STATUS_STYLES: Record<AnyStatus, { dot: string; label: string; text: string; pulse: boolean }> = {
  online:      { dot: "bg-emerald-400", label: "Online",      text: "text-emerald-400", pulse: true  },
  offline:     { dot: "bg-red-400",     label: "Offline",     text: "text-red-400",     pulse: false },
  maintenance: { dot: "bg-amber-400",   label: "Maintenance", text: "text-amber-400",   pulse: false },
  restarting:  { dot: "bg-amber-400",   label: "Restarting",  text: "text-amber-400",   pulse: true  },
};

const GAME_ICONS: Record<string, string> = {
  minecraft: "⛏",
  rust:      "🔧",
  valheim:   "⚔️",
  cs2:       "🎯",
  csgo:      "🎯",
  ark:       "🦕",
  terraria:  "🌳",
  gmod:      "🔫",
  default:   "🖥",
};

function gameIcon(type: string) {
  return GAME_ICONS[type.toLowerCase().split(/\s+/)[0]] ?? GAME_ICONS.default;
}

function ServerCard({ server }: { server: GameServer }) {
  const status = server.status as AnyStatus;
  const s = STATUS_STYLES[status] ?? STATUS_STYLES.offline;

  return (
    <div className="glass-card-hover rounded-2xl p-6 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-600/30 to-purple-900/30 border border-purple-500/20 flex items-center justify-center text-xl flex-shrink-0">
            {gameIcon(server.game_type)}
          </div>
          <div>
            <h3 className="text-white font-semibold text-lg leading-tight">{server.name}</h3>
            <p className="text-white/40 text-xs mt-0.5">{server.game_type}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className={`w-2 h-2 rounded-full ${s.dot}${s.pulse ? " animate-pulse" : ""}`} />
          <span className={`text-xs font-semibold ${s.text}`}>{s.label}</span>
        </div>
      </div>

      {server.description && (
        <p className="text-white/50 text-sm leading-relaxed">{server.description}</p>
      )}

      <div className="mt-auto pt-3 border-t border-white/[0.06]">
        <p className="text-white/25 text-xs mb-1 uppercase tracking-wider">Connect</p>
        <code className="text-purple-300 text-sm font-mono">{server.ip}:{server.port}</code>
      </div>
    </div>
  );
}

export default function GameServersPage() {
  const servers = getAllGameServers();
  const onlineCount = servers.filter((s) => s.status === "online").length;

  return (
    <div className="min-h-screen pt-24 pb-32 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Hero */}
        <div className="text-center mb-16">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-purple-400/70 mb-4">Community</p>
          <h1
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-6"
            style={{
              background: "linear-gradient(135deg, #ffffff 0%, #c4b5fd 60%, #8b5cf6 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Game Servers
          </h1>
          <p className="text-white/50 text-lg max-w-xl mx-auto">
            Jump in and play with the community. All servers, all in one place.
          </p>

          {onlineCount > 0 && (
            <div className="inline-flex items-center gap-2 mt-6 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-400 text-sm font-medium">
                {onlineCount} of {servers.length} server{servers.length !== 1 ? "s" : ""} online
              </span>
            </div>
          )}
        </div>

        {/* Grid */}
        {servers.length === 0 ? (
          <div className="glass-card rounded-2xl p-16 text-center">
            <p className="text-white/30 text-4xl mb-4">🖥</p>
            <p className="text-white/40 text-lg">No game servers yet.</p>
            <p className="text-white/25 text-sm mt-2">Check back soon!</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {servers.map((s) => (
              <ServerCard key={s.id} server={s} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
