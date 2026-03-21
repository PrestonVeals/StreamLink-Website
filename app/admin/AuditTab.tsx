"use client";

import { useState } from "react";
import type { AuditEntry, AuditAction, AuditResource } from "@/lib/db";

const ACTION_STYLE: Record<AuditAction, { label: string; color: string; bg: string; border: string }> = {
  create: { label: "Created", color: "rgba(110,231,183,0.9)", bg: "rgba(16,185,129,0.12)",  border: "rgba(16,185,129,0.25)"  },
  update: { label: "Updated", color: "rgba(196,181,253,0.9)", bg: "rgba(139,92,246,0.12)",  border: "rgba(139,92,246,0.25)"  },
  delete: { label: "Deleted", color: "rgba(252,165,165,0.9)", bg: "rgba(239,68,68,0.12)",   border: "rgba(239,68,68,0.25)"   },
};

const RESOURCE_LABELS: Record<AuditResource, string> = {
  streamer:     "Streamer",
  team:         "Team",
  partner:      "Partner",
  sponsor:      "Sponsor",
  announcement: "Announcement",
  settings:     "Settings",
  admin_user:   "Admin User",
  schedule:     "Schedule",
  game_server:  "Game Server",
};

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function AuditTab({ initialLog }: { initialLog: AuditEntry[] }) {
  const [log, setLog] = useState<AuditEntry[]>(initialLog);
  const [filter, setFilter] = useState<AuditResource | "all">("all");
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    const res = await fetch("/api/audit");
    if (res.ok) setLog(await res.json());
    setLoading(false);
  }

  const filtered = filter === "all" ? log : log.filter((e) => e.resource === filter);

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-white">Audit Log</h2>
          <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>
            All admin actions — last 500 entries
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Filter */}
          <select
            className="input-glass text-sm py-1.5"
            value={filter}
            onChange={(e) => setFilter(e.target.value as AuditResource | "all")}
          >
            <option value="all">All resources</option>
            {(Object.keys(RESOURCE_LABELS) as AuditResource[]).map((r) => (
              <option key={r} value={r}>{RESOURCE_LABELS[r]}</option>
            ))}
          </select>
          <button
            onClick={refresh}
            disabled={loading}
            className="btn-secondary text-sm py-1.5"
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card p-10 text-center text-white/40">
          {log.length === 0 ? "No activity recorded yet." : "No entries match this filter."}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((entry) => {
            const action = ACTION_STYLE[entry.action];
            return (
              <div
                key={entry.id}
                className="glass-card px-4 py-3 flex items-center gap-4"
              >
                {/* Action badge */}
                <span
                  className="flex-shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide"
                  style={{ background: action.bg, border: `1px solid ${action.border}`, color: action.color }}
                >
                  {action.label}
                </span>

                {/* Resource type */}
                <span
                  className="flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded"
                  style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.45)" }}
                >
                  {RESOURCE_LABELS[entry.resource]}
                </span>

                {/* Name */}
                <span className="flex-1 min-w-0 text-sm font-medium text-white truncate">
                  {entry.resource_name}
                </span>

                {/* Details */}
                {entry.details && (
                  <span className="hidden sm:block text-xs truncate max-w-[160px]" style={{ color: "rgba(255,255,255,0.30)" }}>
                    {entry.details}
                  </span>
                )}

                {/* User */}
                <span
                  className="flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded"
                  style={{ background: "rgba(139,92,246,0.15)", color: "rgba(196,181,253,0.8)" }}
                >
                  {entry.username}
                </span>

                {/* Timestamp */}
                <span className="flex-shrink-0 text-xs hidden md:block" style={{ color: "rgba(255,255,255,0.28)" }}>
                  {formatTime(entry.timestamp)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
