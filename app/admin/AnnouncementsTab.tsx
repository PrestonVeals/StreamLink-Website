"use client";

import { useState, useRef } from "react";
import { FF, Toast, RowActions } from "./StreamersTab";
import type { Announcement, AnnouncementType } from "@/lib/db";

const TYPE_CONFIG: Record<AnnouncementType, { label: string; color: string; bg: string; border: string }> = {
  info:   { label: "Info",   color: "rgba(147,197,253,0.9)", bg: "rgba(59,130,246,0.12)",  border: "rgba(59,130,246,0.25)"  },
  update: { label: "Update", color: "rgba(196,181,253,0.9)", bg: "rgba(139,92,246,0.12)",  border: "rgba(139,92,246,0.25)"  },
  event:  { label: "Event",  color: "rgba(110,231,183,0.9)", bg: "rgba(16,185,129,0.12)",  border: "rgba(16,185,129,0.25)"  },
};

const emptyForm = { title: "", body: "", type: "info" as AnnouncementType, active: true, show_from: "", show_until: "" };

export default function AnnouncementsTab({ initialAnnouncements }: { initialAnnouncements: Announcement[] }) {
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  async function refresh() {
    const res = await fetch("/api/announcements");
    if (res.ok) setAnnouncements(await res.json());
  }

  function startEdit(a: Announcement) {
    setEditingId(a.id);
    setForm({
      title: a.title, body: a.body, type: a.type, active: a.active,
      show_from: a.show_from ? a.show_from.slice(0, 16) : "",
      show_until: a.show_until ? a.show_until.slice(0, 16) : "",
    });
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  }

  function cancelEdit() { setEditingId(null); setForm(emptyForm); setError(""); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!form.title.trim() || !form.body.trim()) { setError("Title and body are required."); return; }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        body: form.body.trim(),
        type: form.type,
        active: form.active,
        show_from: form.show_from ? new Date(form.show_from).toISOString() : null,
        show_until: form.show_until ? new Date(form.show_until).toISOString() : null,
      };
      const res = await fetch(
        editingId !== null ? `/api/announcements/${editingId}` : "/api/announcements",
        { method: editingId !== null ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }
      );
      if (!res.ok) throw new Error((await res.json()).error || "Failed");
      setSuccess(editingId !== null ? "Announcement updated!" : "Announcement posted!");
      setEditingId(null); setForm(emptyForm);
      await refresh();
    } catch (err: unknown) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/announcements/${id}`, { method: "DELETE" });
    if (res.ok) { setSuccess("Announcement deleted."); setDeleteConfirm(null); if (editingId === id) cancelEdit(); await refresh(); }
    else setError("Failed to delete.");
  }

  async function toggleActive(a: Announcement) {
    await fetch(`/api/announcements/${a.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !a.active }),
    });
    await refresh();
  }

  return (
    <>
      {(success || error) && <Toast msg={success || error} ok={!!success} onDone={() => { setSuccess(""); setError(""); }} />}
      <div className="grid lg:grid-cols-5 gap-8">
        {/* Form */}
        <div ref={formRef} className="lg:col-span-2">
          <div className="glass-card p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-white mb-5">{editingId !== null ? "Edit Announcement" : "New Announcement"}</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <FF label="Title *">
                <input className="input-glass" placeholder="Announcement title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </FF>
              <FF label="Body *">
                <textarea className="input-glass resize-none" rows={4} placeholder="Write your announcement..." value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required />
              </FF>
              <FF label="Type">
                <select className="input-glass" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as AnnouncementType })}>
                  <option value="info">Info</option>
                  <option value="update">Update</option>
                  <option value="event">Event</option>
                </select>
              </FF>
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <div
                  className="relative w-10 h-5 rounded-full transition-colors duration-200 flex-shrink-0"
                  style={{ background: form.active ? "rgba(139,92,246,0.7)" : "rgba(255,255,255,0.12)" }}
                  onClick={() => setForm({ ...form, active: !form.active })}
                >
                  <div
                    className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200"
                    style={{ transform: form.active ? "translateX(22px)" : "translateX(2px)" }}
                  />
                </div>
                <span className="text-sm text-white/60">{form.active ? "Visible on homepage" : "Hidden"}</span>
              </label>

              {/* Scheduling */}
              <div className="border-t border-white/10 pt-4">
                <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Scheduling (optional)</p>
                <div className="flex flex-col gap-3">
                  <FF label="Show From">
                    <input
                      className="input-glass"
                      type="datetime-local"
                      value={form.show_from}
                      onChange={e => setForm({ ...form, show_from: e.target.value })}
                    />
                  </FF>
                  <FF label="Hide After">
                    <input
                      className="input-glass"
                      type="datetime-local"
                      value={form.show_until}
                      onChange={e => setForm({ ...form, show_until: e.target.value })}
                    />
                  </FF>
                  <p className="text-xs text-white/30">Leave blank for no time restriction.</p>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? "Saving..." : editingId !== null ? "Update" : "Post"}
                </button>
                {editingId !== null && <button type="button" onClick={cancelEdit} className="btn-secondary">Cancel</button>}
              </div>
            </form>
          </div>
        </div>

        {/* List */}
        <div className="lg:col-span-3">
          <h2 className="text-lg font-semibold text-white mb-5">
            Announcements <span className="ml-1 text-sm font-normal text-white/40">({announcements.length})</span>
          </h2>
          {announcements.length === 0 ? (
            <div className="glass-card p-10 text-center text-white/40">No announcements yet. Create one using the form.</div>
          ) : (
            <div className="flex flex-col gap-3">
              {announcements.map((a) => {
                const cfg = TYPE_CONFIG[a.type];
                const hasSchedule = a.show_from || a.show_until;
                return (
                  <div
                    key={a.id}
                    className={`glass-card p-4 flex items-start gap-4 transition-all duration-300 ${editingId === a.id ? "border-purple-500/40 bg-purple-500/10" : ""} ${!a.active ? "opacity-50" : ""}`}
                  >
                    <div
                      className="flex-shrink-0 mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide"
                      style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color }}
                    >
                      {cfg.label}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">{a.title}</p>
                      <p className="text-white/40 text-xs mt-0.5 line-clamp-2">{a.body}</p>
                      {hasSchedule && (
                        <p className="text-white/30 text-xs mt-1">
                          {a.show_from && `From ${new Date(a.show_from).toLocaleString()}`}
                          {a.show_from && a.show_until && " · "}
                          {a.show_until && `Until ${new Date(a.show_until).toLocaleString()}`}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => toggleActive(a)}
                        className="text-xs px-2 py-1 rounded transition-colors"
                        style={
                          a.active
                            ? { background: "rgba(16,185,129,0.15)", color: "rgba(110,231,183,0.9)", border: "1px solid rgba(16,185,129,0.25)" }
                            : { background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.35)", border: "1px solid rgba(255,255,255,0.10)" }
                        }
                        title={a.active ? "Click to hide" : "Click to show"}
                      >
                        {a.active ? "Live" : "Hidden"}
                      </button>
                      <RowActions
                        onEdit={() => startEdit(a)}
                        deleteConfirm={deleteConfirm === a.id}
                        onConfirmDelete={() => handleDelete(a.id)}
                        onCancelDelete={() => setDeleteConfirm(null)}
                        onRequestDelete={() => setDeleteConfirm(a.id)}
                      />
                    </div>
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
