"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import type { ScheduleEntry, DayOfWeek } from "@/lib/db";

interface Streamer {
  id: number; name: string; avatar_url: string | null; description: string | null;
  twitch_url: string | null; kick_url: string | null; youtube_url: string | null;
  twitter_url: string | null; facebook_url: string | null; instagram_url: string | null;
  tiktok_url: string | null; tags: string | null; featured: boolean; created_at: string;
}

const DAYS: DayOfWeek[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const PLATFORMS = ["Twitch", "Kick", "YouTube", "Facebook", "Instagram", "Other"];
const TIMEZONES: { value: string; label: string }[] = [
  { value: "UTC",  label: "UTC (UTC+0)" },
  { value: "GMT",  label: "GMT (UTC+0)" },
  { value: "EST",  label: "EST (UTC-5)" },
  { value: "EDT",  label: "EDT (UTC-4)" },
  { value: "CST",  label: "CST (UTC-6)" },
  { value: "CDT",  label: "CDT (UTC-5)" },
  { value: "MST",  label: "MST (UTC-7)" },
  { value: "MDT",  label: "MDT (UTC-6)" },
  { value: "PST",  label: "PST (UTC-8)" },
  { value: "PDT",  label: "PDT (UTC-7)" },
  { value: "AKST", label: "AKST (UTC-9)" },
  { value: "HST",  label: "HST (UTC-10)" },
  { value: "BST",  label: "BST (UTC+1)" },
  { value: "CET",  label: "CET (UTC+1)" },
  { value: "CEST", label: "CEST (UTC+2)" },
  { value: "JST",  label: "JST (UTC+9)" },
  { value: "KST",  label: "KST (UTC+9)" },
  { value: "AEST", label: "AEST (UTC+10)" },
  { value: "AEDT", label: "AEDT (UTC+11)" },
  { value: "NZST", label: "NZST (UTC+12)" },
];

const emptyForm = { name: "", avatar_url: "", description: "", twitch_url: "", kick_url: "", youtube_url: "", twitter_url: "", facebook_url: "", instagram_url: "", tiktok_url: "", tags: "" };
const emptySlot = { day: "Monday" as DayOfWeek, start_time: "18:00", end_time: "20:00", platforms: ["Twitch"] as string[], timezone: "UTC", notes: "" };

export default function StreamersTab({ initialStreamers }: { initialStreamers: Streamer[] }) {
  const [streamers, setStreamers] = useState<Streamer[]>(initialStreamers);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [rosterSearch, setRosterSearch] = useState("");
  const formRef = useRef<HTMLDivElement>(null);

  // Per-streamer schedule state
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const [slotForm, setSlotForm] = useState(emptySlot);
  const [editingSlotId, setEditingSlotId] = useState<number | null>(null);
  const [showSlotForm, setShowSlotForm] = useState(false);
  const [slotSaving, setSlotSaving] = useState(false);
  const [slotDeleteConfirm, setSlotDeleteConfirm] = useState<number | null>(null);

  async function refresh() {
    const res = await fetch("/api/streamers");
    if (res.ok) setStreamers(await res.json());
  }

  async function fetchSchedule(streamerId: number) {
    const res = await fetch(`/api/admin/schedule?streamer_id=${streamerId}`);
    if (res.ok) setSchedule(await res.json());
    else setSchedule([]);
  }

  function startEdit(s: Streamer) {
    setEditingId(s.id);
    setForm({ name: s.name, avatar_url: s.avatar_url || "", description: s.description || "", twitch_url: s.twitch_url || "", kick_url: s.kick_url || "", youtube_url: s.youtube_url || "", twitter_url: s.twitter_url || "", facebook_url: s.facebook_url || "", instagram_url: s.instagram_url || "", tiktok_url: s.tiktok_url || "", tags: s.tags ? JSON.parse(s.tags).join(", ") : "" });
    setShowSlotForm(false); setEditingSlotId(null); setSlotForm(emptySlot);
    fetchSchedule(s.id);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  }

  function cancelEdit() {
    setEditingId(null); setForm(emptyForm); setError("");
    setSchedule([]); setShowSlotForm(false); setEditingSlotId(null); setSlotForm(emptySlot);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!form.name.trim()) { setError("Name is required."); return; }
    setSaving(true);
    try {
      const tags = form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : [];
      const payload = { name: form.name.trim(), avatar_url: form.avatar_url || null, description: form.description || null, twitch_url: form.twitch_url || null, kick_url: form.kick_url || null, youtube_url: form.youtube_url || null, twitter_url: form.twitter_url || null, facebook_url: form.facebook_url || null, instagram_url: form.instagram_url || null, tiktok_url: form.tiktok_url || null, tags };
      const res = await fetch(editingId !== null ? `/api/streamers/${editingId}` : "/api/streamers", { method: editingId !== null ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error((await res.json()).error || "Failed");
      setSuccess(editingId !== null ? "Streamer updated!" : "Streamer added!");
      setEditingId(null); setForm(emptyForm);
      setSchedule([]); setShowSlotForm(false);
      await refresh();
    } catch (err: unknown) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/streamers/${id}`, { method: "DELETE" });
    if (res.ok) { setSuccess("Streamer removed."); setDeleteConfirm(null); if (editingId === id) cancelEdit(); await refresh(); }
    else setError("Failed to delete.");
  }

  async function toggleFeatured(id: number, current: boolean) {
    await fetch(`/api/streamers/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ featured: !current }) });
    await refresh();
  }

  async function moveStreamer(id: number, direction: "up" | "down") {
    const idx = streamers.findIndex(s => s.id === id);
    if (direction === "up" && idx === 0) return;
    if (direction === "down" && idx === streamers.length - 1) return;
    const next = [...streamers];
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    setStreamers(next);
    await fetch("/api/streamers/reorder", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: next.map(s => s.id) }) });
  }

  // ─── Schedule slot handlers ────────────────────────────────────

  function startEditSlot(slot: ScheduleEntry) {
    setEditingSlotId(slot.id);
    setSlotForm({ day: slot.day, start_time: slot.start_time, end_time: slot.end_time, platforms: slot.platforms, timezone: slot.timezone, notes: slot.notes || "" });
    setShowSlotForm(true);
  }

  function cancelSlot() { setShowSlotForm(false); setEditingSlotId(null); setSlotForm(emptySlot); }

  async function handleSlotSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingId) return;
    setSlotSaving(true);
    try {
      const payload = { ...slotForm, streamer_id: editingId, notes: slotForm.notes.trim() || null, platforms: slotForm.platforms.length > 0 ? slotForm.platforms : ["Twitch"] };
      const url = editingSlotId !== null ? `/api/admin/schedule/${editingSlotId}` : "/api/admin/schedule";
      const method = editingSlotId !== null ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error((await res.json()).error || "Failed");
      cancelSlot();
      await fetchSchedule(editingId);
    } catch (err: unknown) { setError(err instanceof Error ? err.message : "Failed to save slot."); }
    finally { setSlotSaving(false); }
  }

  async function handleSlotDelete(slotId: number) {
    const res = await fetch(`/api/admin/schedule/${slotId}`, { method: "DELETE" });
    if (res.ok) { setSlotDeleteConfirm(null); if (editingId) await fetchSchedule(editingId); }
    else setError("Failed to delete slot.");
  }

  return (
    <>
      {(success || error) && <Toast msg={success || error} ok={!!success} onDone={() => { setSuccess(""); setError(""); }} />}
      <div className="grid lg:grid-cols-5 gap-8">
        <div ref={formRef} className="lg:col-span-2">
          <div className="glass-card p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-white mb-5">{editingId !== null ? "Edit Streamer" : "Add Streamer"}</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <FF label="Name *"><input className="input-glass" placeholder="Streamer name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></FF>
              <FF label="Avatar URL"><input className="input-glass" placeholder="https://..." value={form.avatar_url} onChange={e => setForm({ ...form, avatar_url: e.target.value })} /></FF>
              <FF label="Description"><textarea className="input-glass resize-none" rows={3} placeholder="Short bio..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></FF>
              <FF label="Tags (comma-separated)"><input className="input-glass" placeholder="FPS, IRL, Gaming" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} /></FF>

              <div className="border-t border-white/10 pt-4">
                <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Platform Links</p>
                {([["twitch_url","Twitch URL"],["kick_url","Kick URL"],["youtube_url","YouTube URL"],["twitter_url","X / Twitter URL"],["facebook_url","Facebook URL"],["instagram_url","Instagram URL"],["tiktok_url","TikTok URL"]] as const).map(([key, label]) => (
                  <FF key={key} label={label}><input className="input-glass" placeholder="https://..." value={form[key as keyof typeof form] as string} onChange={e => setForm({ ...form, [key]: e.target.value })} /></FF>
                ))}
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? "Saving..." : editingId !== null ? "Update" : "Add Streamer"}</button>
                {editingId !== null && <button type="button" onClick={cancelEdit} className="btn-secondary">Cancel</button>}
              </div>
            </form>

            {/* ── Stream Schedule (only when editing) ──────────────── */}
            {editingId !== null && (
              <div className="border-t border-white/10 mt-6 pt-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Stream Schedule</p>
                  {!showSlotForm && (
                    <button
                      type="button"
                      onClick={() => { setEditingSlotId(null); setSlotForm(emptySlot); setShowSlotForm(true); }}
                      className="text-xs px-2.5 py-1 rounded-lg transition-colors"
                      style={{ background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.25)", color: "rgba(196,181,253,0.9)" }}
                    >
                      + Add slot
                    </button>
                  )}
                </div>

                {/* Existing slots */}
                {schedule.length > 0 && (
                  <div className="flex flex-col gap-2 mb-4">
                    {schedule.map(slot => (
                      <div key={slot.id} className="rounded-xl px-3 py-2.5 flex items-center gap-2" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                        <div className="flex-1 min-w-0">
                          <p className="text-white/80 text-xs font-medium">{slot.day}</p>
                          <p className="text-white/40 text-xs">{slot.start_time}–{slot.end_time} · {slot.platforms.join(", ")} · {slot.timezone}</p>
                          {slot.notes && <p className="text-white/30 text-xs truncate">{slot.notes}</p>}
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button onClick={() => startEditSlot(slot)} className="p-1 rounded text-white/30 hover:text-purple-400 transition-colors">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          {slotDeleteConfirm === slot.id ? (
                            <div className="flex items-center gap-1">
                              <button onClick={() => handleSlotDelete(slot.id)} className="text-[10px] text-red-400 px-1.5 py-0.5 rounded bg-red-500/20 hover:bg-red-500/30 transition-colors">Del</button>
                              <button onClick={() => setSlotDeleteConfirm(null)} className="text-[10px] text-white/40 px-1.5 py-0.5 rounded hover:bg-white/10 transition-colors">✕</button>
                            </div>
                          ) : (
                            <button onClick={() => setSlotDeleteConfirm(slot.id)} className="p-1 rounded text-white/30 hover:text-red-400 transition-colors">
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add / Edit slot form */}
                {showSlotForm && (
                  <form onSubmit={handleSlotSubmit} className="flex flex-col gap-3 rounded-xl p-3" style={{ background: "rgba(139,92,246,0.06)", border: "1px solid rgba(139,92,246,0.18)" }}>
                    <div className="grid grid-cols-2 gap-2">
                      <FF label="Start">
                        <input className="input-glass text-sm py-1.5" type="time" value={slotForm.start_time} onChange={e => setSlotForm({ ...slotForm, start_time: e.target.value })} />
                      </FF>
                      <FF label="End">
                        <input className="input-glass text-sm py-1.5" type="time" value={slotForm.end_time} onChange={e => setSlotForm({ ...slotForm, end_time: e.target.value })} />
                      </FF>
                    </div>
                    <FF label="Day">
                      <select className="input-glass text-sm py-1.5" value={slotForm.day} onChange={e => setSlotForm({ ...slotForm, day: e.target.value as DayOfWeek })}>
                        {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </FF>
                    <FF label="Platforms (select all that apply)">
                      <div className="flex flex-wrap gap-1.5 mt-0.5">
                        {PLATFORMS.map(p => {
                          const active = slotForm.platforms.includes(p);
                          return (
                            <button
                              key={p}
                              type="button"
                              onClick={() => {
                                const next = active
                                  ? slotForm.platforms.filter(x => x !== p)
                                  : [...slotForm.platforms, p];
                                setSlotForm({ ...slotForm, platforms: next.length > 0 ? next : [p] });
                              }}
                              className="text-xs px-2.5 py-1 rounded-lg transition-all duration-150"
                              style={active
                                ? { background: "rgba(139,92,246,0.25)", border: "1px solid rgba(139,92,246,0.50)", color: "rgba(196,181,253,1)" }
                                : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.10)", color: "rgba(255,255,255,0.40)" }
                              }
                            >
                              {p}
                            </button>
                          );
                        })}
                      </div>
                    </FF>
                    <FF label="Timezone">
                      <select className="input-glass text-sm py-1.5" value={slotForm.timezone} onChange={e => setSlotForm({ ...slotForm, timezone: e.target.value })}>
                        {TIMEZONES.map(tz => <option key={tz.value} value={tz.value}>{tz.label}</option>)}
                      </select>
                    </FF>
                    <FF label="Notes (optional)">
                      <input className="input-glass text-sm py-1.5" placeholder="Any extra info..." value={slotForm.notes} onChange={e => setSlotForm({ ...slotForm, notes: e.target.value })} />
                    </FF>
                    <div className="flex gap-2">
                      <button type="submit" disabled={slotSaving} className="btn-primary flex-1 text-xs py-1.5">{slotSaving ? "Saving..." : editingSlotId !== null ? "Update Slot" : "Add Slot"}</button>
                      <button type="button" onClick={cancelSlot} className="btn-secondary text-xs py-1.5">Cancel</button>
                    </div>
                  </form>
                )}

                {schedule.length === 0 && !showSlotForm && (
                  <p className="text-xs text-white/25 text-center py-2">No schedule slots yet.</p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
            <h2 className="text-lg font-semibold text-white">Roster <span className="ml-1 text-sm font-normal text-white/40">({streamers.length})</span></h2>
            {streamers.length > 3 && (
              <div className="relative">
                <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none" style={{ color: "rgba(255,255,255,0.25)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  className="input-glass pl-8 pr-3 py-1.5 text-xs w-48"
                  placeholder="Search roster…"
                  value={rosterSearch}
                  onChange={e => setRosterSearch(e.target.value)}
                />
              </div>
            )}
          </div>
          {streamers.length === 0 ? (
            <div className="glass-card p-10 text-center text-white/40">No streamers yet. Add one using the form.</div>
          ) : (
            <div className="flex flex-col gap-3">
              {streamers.filter(s => !rosterSearch.trim() || s.name.toLowerCase().includes(rosterSearch.trim().toLowerCase())).map((s, idx) => {
                const tags: string[] = s.tags ? JSON.parse(s.tags) : [];
                const initials = s.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
                return (
                  <div key={s.id} className={`glass-card p-4 flex items-center gap-4 transition-all duration-300 ${editingId === s.id ? "border-purple-500/40 bg-purple-500/10" : ""}`}>
                    {/* Reorder buttons */}
                    <div className="flex flex-col gap-0.5 flex-shrink-0">
                      <button onClick={() => moveStreamer(s.id, "up")} disabled={idx === 0} className="text-white/30 hover:text-white/80 disabled:opacity-20 disabled:cursor-not-allowed transition-colors p-0.5 rounded" title="Move up">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" /></svg>
                      </button>
                      <button onClick={() => moveStreamer(s.id, "down")} disabled={idx === streamers.length - 1} className="text-white/30 hover:text-white/80 disabled:opacity-20 disabled:cursor-not-allowed transition-colors p-0.5 rounded" title="Move down">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
                      </button>
                    </div>
                    <div className="flex-shrink-0">
                      {s.avatar_url ? <div className="relative w-10 h-10 rounded-full overflow-hidden"><Image src={s.avatar_url} alt={s.name} fill className="object-cover" sizes="40px" /></div>
                        : <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center text-white text-sm font-bold">{initials}</div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">{s.name}</p>
                      {tags.length > 0 && <p className="text-white/40 text-xs truncate">{tags.join(", ")}</p>}
                    </div>
                    <button
                      onClick={() => toggleFeatured(s.id, s.featured ?? false)}
                      title={s.featured ? "Remove from featured" : "Mark as featured"}
                      className="p-1.5 rounded-lg transition-colors hover:bg-yellow-500/10"
                      style={{ color: s.featured ? "rgba(251,191,36,0.9)" : "rgba(255,255,255,0.20)" }}
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill={s.featured ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                    </button>
                    <RowActions onEdit={() => startEdit(s)} deleteConfirm={deleteConfirm === s.id} onConfirmDelete={() => handleDelete(s.id)} onCancelDelete={() => setDeleteConfirm(null)} onRequestDelete={() => setDeleteConfirm(s.id)} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ─── Shared helpers ──────────────────────────────────────────────

export function FF({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex flex-col gap-1.5"><label className="text-xs text-white/50 font-medium">{label}</label>{children}</div>;
}

export function Toast({ msg, ok, onDone }: { msg: string; ok: boolean; onDone: () => void }) {
  return (
    <div className={`mb-6 px-5 py-3 rounded-xl text-sm font-medium flex items-center justify-between ${ok ? "bg-green-500/20 border border-green-500/30 text-green-300" : "bg-red-500/20 border border-red-500/30 text-red-300"}`}>
      {msg}
      <button onClick={onDone} className="ml-4 opacity-60 hover:opacity-100 text-lg leading-none">×</button>
    </div>
  );
}

export function RowActions({ onEdit, deleteConfirm, onConfirmDelete, onCancelDelete, onRequestDelete }: { onEdit: () => void; deleteConfirm: boolean; onConfirmDelete: () => void; onCancelDelete: () => void; onRequestDelete: () => void }) {
  return (
    <div className="flex items-center gap-2 flex-shrink-0">
      <button onClick={onEdit} className="text-white/50 hover:text-purple-400 transition-colors p-1.5 rounded-lg hover:bg-purple-500/10" title="Edit">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
      </button>
      {deleteConfirm ? (
        <div className="flex items-center gap-1">
          <button onClick={onConfirmDelete} className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded bg-red-500/20 hover:bg-red-500/30 transition-colors">Confirm</button>
          <button onClick={onCancelDelete} className="text-xs text-white/40 hover:text-white px-2 py-1 rounded hover:bg-white/10 transition-colors">Cancel</button>
        </div>
      ) : (
        <button onClick={onRequestDelete} className="text-white/50 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-500/10" title="Delete">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        </button>
      )}
    </div>
  );
}
