"use client";

import { useState } from "react";
import { FF, Toast, RowActions } from "./StreamersTab";
import type { GameServer, GameServerStatus } from "@/lib/db";

type Form = {
  name: string;
  ip: string;
  port: string;
  game_type: string;
  description: string;
  status: GameServerStatus;
};

const EMPTY: Form = { name: "", ip: "", port: "", game_type: "", description: "", status: "online" };

const STATUS_OPTIONS: { value: GameServerStatus; label: string }[] = [
  { value: "online",      label: "Online"      },
  { value: "offline",     label: "Offline"     },
  { value: "maintenance", label: "Maintenance" },
  { value: "restarting",  label: "Restarting"  },
];

const STATUS_BADGE: Record<GameServerStatus, string> = {
  online:      "bg-emerald-500/12 border-emerald-500/25 text-emerald-400",
  offline:     "bg-red-500/12 border-red-500/25 text-red-400",
  maintenance: "bg-amber-500/12 border-amber-500/25 text-amber-400",
  restarting:  "bg-amber-500/12 border-amber-500/25 text-amber-400",
};

export default function GameServersTab({ initialServers }: { initialServers: GameServer[] }) {
  const [servers, setServers] = useState<GameServer[]>(initialServers);
  const [form, setForm] = useState<Form>(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: true });
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  async function refresh() {
    const res = await fetch("/api/game-servers");
    if (res.ok) setServers(await res.json());
  }

  function startEdit(s: GameServer) {
    setEditingId(s.id);
    setForm({
      name: s.name,
      ip: s.ip,
      port: String(s.port),
      game_type: s.game_type,
      description: s.description ?? "",
      status: s.status,
    });
  }

  function cancelEdit() { setEditingId(null); setForm(EMPTY); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim())      { setMsg({ text: "Name is required.", ok: false }); return; }
    if (!form.ip.trim())        { setMsg({ text: "IP address is required.", ok: false }); return; }
    if (!form.port.trim() || isNaN(Number(form.port))) { setMsg({ text: "Valid port is required.", ok: false }); return; }
    if (!form.game_type.trim()) { setMsg({ text: "Game type is required.", ok: false }); return; }

    setSaving(true);
    try {
      const payload = {
        name:        form.name.trim(),
        ip:          form.ip.trim(),
        port:        Number(form.port),
        game_type:   form.game_type.trim(),
        description: form.description.trim() || null,
        status:      form.status,
      };
      const res = await fetch(
        editingId !== null ? `/api/game-servers/${editingId}` : "/api/game-servers",
        { method: editingId !== null ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }
      );
      if (!res.ok) throw new Error((await res.json()).error || "Failed");
      setMsg({ text: editingId !== null ? "Server updated!" : "Server added!", ok: true });
      setEditingId(null);
      setForm(EMPTY);
      await refresh();
    } catch (err: unknown) {
      setMsg({ text: err instanceof Error ? err.message : "Something went wrong.", ok: false });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/game-servers/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMsg({ text: "Server removed.", ok: true });
      setDeleteConfirm(null);
      if (editingId === id) cancelEdit();
      await refresh();
    } else {
      setMsg({ text: "Failed to delete.", ok: false });
    }
  }

  return (
    <>
      {msg.text && <Toast msg={msg.text} ok={msg.ok} onDone={() => setMsg({ text: "", ok: true })} />}

      <div className="grid lg:grid-cols-5 gap-8">
        {/* ── Form ── */}
        <div className="lg:col-span-2">
          <div className="glass-card p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-white mb-5">
              {editingId !== null ? "Edit Server" : "Add Server"}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <FF label="Server Name *">
                <input className="input-glass" placeholder="e.g. StreamLink SMP" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </FF>
              <FF label="Game Type *">
                <input className="input-glass" placeholder="e.g. Minecraft, Rust, Valheim" value={form.game_type} onChange={e => setForm({ ...form, game_type: e.target.value })} required />
              </FF>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <FF label="IP Address *">
                    <input className="input-glass font-mono" placeholder="play.example.com" value={form.ip} onChange={e => setForm({ ...form, ip: e.target.value })} required />
                  </FF>
                </div>
                <FF label="Port *">
                  <input className="input-glass font-mono" placeholder="25565" type="number" min={1} max={65535} value={form.port} onChange={e => setForm({ ...form, port: e.target.value })} required />
                </FF>
              </div>
              <FF label="Description">
                <textarea className="input-glass resize-none" rows={3} placeholder="Short description or rules..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </FF>
              <FF label="Status">
                <select
                  className="input-glass"
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value as GameServerStatus })}
                >
                  {STATUS_OPTIONS.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </FF>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? "Saving..." : editingId !== null ? "Update" : "Add Server"}
                </button>
                {editingId !== null && (
                  <button type="button" onClick={cancelEdit} className="btn-secondary">Cancel</button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* ── List ── */}
        <div className="lg:col-span-3">
          <h2 className="text-lg font-semibold text-white mb-5">
            Game Servers <span className="ml-1 text-sm font-normal text-white/40">({servers.length})</span>
          </h2>

          {servers.length === 0 ? (
            <div className="glass-card p-10 text-center text-white/40">No game servers yet.</div>
          ) : (
            <div className="flex flex-col gap-3">
              {servers.map((s) => (
                <div
                  key={s.id}
                  className={`glass-card p-4 flex items-center gap-4 transition-all duration-300 ${editingId === s.id ? "border-purple-500/40 bg-purple-500/10" : ""}`}
                >
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600/30 to-purple-900/30 border border-purple-500/20 flex items-center justify-center text-lg flex-shrink-0">
                    🖥
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-white font-medium truncate">{s.name}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium capitalize ${STATUS_BADGE[s.status]}`}>
                        {s.status}
                      </span>
                    </div>
                    <p className="text-white/40 text-xs mt-0.5 truncate">
                      {s.game_type} &nbsp;·&nbsp; <code className="font-mono text-purple-300/60">{s.ip}:{s.port}</code>
                    </p>
                  </div>

                  <RowActions
                    onEdit={() => startEdit(s)}
                    deleteConfirm={deleteConfirm === s.id}
                    onConfirmDelete={() => handleDelete(s.id)}
                    onCancelDelete={() => setDeleteConfirm(null)}
                    onRequestDelete={() => setDeleteConfirm(s.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
