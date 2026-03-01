"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { FF, Toast, RowActions } from "./StreamersTab";
import type { TeamMember } from "@/lib/db";

const emptyForm = { name: "", role: "", type: "staff" as "staff" | "volunteer", avatar_url: "", bio: "", social_url: "" };

export default function TeamTab({ initialTeam }: { initialTeam: TeamMember[] }) {
  const [members, setMembers] = useState<TeamMember[]>(initialTeam);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  async function refresh() {
    const res = await fetch("/api/team");
    if (res.ok) setMembers(await res.json());
  }

  function startEdit(m: TeamMember) {
    setEditingId(m.id);
    setForm({ name: m.name, role: m.role, type: m.type, avatar_url: m.avatar_url || "", bio: m.bio || "", social_url: m.social_url || "" });
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  }

  function cancelEdit() { setEditingId(null); setForm(emptyForm); setError(""); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!form.name.trim() || !form.role.trim()) { setError("Name and role are required."); return; }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        role: form.role.trim(),
        type: form.type,
        avatar_url: form.avatar_url || null,
        bio: form.bio || null,
        social_url: form.social_url || null,
      };
      const res = await fetch(
        editingId !== null ? `/api/team/${editingId}` : "/api/team",
        { method: editingId !== null ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }
      );
      if (!res.ok) throw new Error((await res.json()).error || "Failed");
      setSuccess(editingId !== null ? "Member updated!" : "Member added!");
      setEditingId(null); setForm(emptyForm);
      await refresh();
    } catch (err: unknown) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/team/${id}`, { method: "DELETE" });
    if (res.ok) { setSuccess("Member removed."); setDeleteConfirm(null); if (editingId === id) cancelEdit(); await refresh(); }
    else setError("Failed to delete.");
  }

  async function moveMember(id: number, direction: "up" | "down") {
    const idx = members.findIndex((m) => m.id === id);
    if (direction === "up" && idx === 0) return;
    if (direction === "down" && idx === members.length - 1) return;
    const next = [...members];
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    setMembers(next);
    await fetch("/api/team/reorder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: next.map((m) => m.id) }),
    });
  }

  return (
    <>
      {(success || error) && <Toast msg={success || error} ok={!!success} onDone={() => { setSuccess(""); setError(""); }} />}
      <div className="grid lg:grid-cols-5 gap-8">
        {/* Form */}
        <div ref={formRef} className="lg:col-span-2">
          <div className="glass-card p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-white mb-5">{editingId !== null ? "Edit Member" : "Add Member"}</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <FF label="Name *">
                <input className="input-glass" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </FF>
              <FF label="Role *">
                <input className="input-glass" placeholder="e.g. Community Manager" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} required />
              </FF>
              <FF label="Type">
                <select
                  className="input-glass"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as "staff" | "volunteer" })}
                >
                  <option value="staff">Staff</option>
                  <option value="volunteer">Volunteer Staff</option>
                </select>
              </FF>
              <FF label="Avatar URL">
                <input className="input-glass" placeholder="https://..." value={form.avatar_url} onChange={(e) => setForm({ ...form, avatar_url: e.target.value })} />
              </FF>
              <FF label="Bio">
                <textarea className="input-glass resize-none" rows={3} placeholder="Short bio..." value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              </FF>
              <FF label="Social / Profile URL">
                <input className="input-glass" placeholder="https://..." value={form.social_url} onChange={(e) => setForm({ ...form, social_url: e.target.value })} />
              </FF>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? "Saving..." : editingId !== null ? "Update" : "Add Member"}
                </button>
                {editingId !== null && <button type="button" onClick={cancelEdit} className="btn-secondary">Cancel</button>}
              </div>
            </form>
          </div>
        </div>

        {/* List */}
        <div className="lg:col-span-3">
          <h2 className="text-lg font-semibold text-white mb-5">
            Team <span className="ml-1 text-sm font-normal text-white/40">({members.length})</span>
          </h2>
          {members.length === 0 ? (
            <div className="glass-card p-10 text-center text-white/40">No team members yet. Add one using the form.</div>
          ) : (
            <div className="flex flex-col gap-3">
              {members.map((m, idx) => {
                const initials = m.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
                return (
                  <div
                    key={m.id}
                    className={`glass-card p-4 flex items-center gap-4 transition-all duration-300 ${editingId === m.id ? "border-purple-500/40 bg-purple-500/10" : ""}`}
                  >
                    {/* Reorder */}
                    <div className="flex flex-col gap-0.5 flex-shrink-0">
                      <button onClick={() => moveMember(m.id, "up")} disabled={idx === 0} className="text-white/30 hover:text-white/80 disabled:opacity-20 disabled:cursor-not-allowed transition-colors p-0.5 rounded" title="Move up">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" /></svg>
                      </button>
                      <button onClick={() => moveMember(m.id, "down")} disabled={idx === members.length - 1} className="text-white/30 hover:text-white/80 disabled:opacity-20 disabled:cursor-not-allowed transition-colors p-0.5 rounded" title="Move down">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
                      </button>
                    </div>

                    {/* Avatar */}
                    <div className="flex-shrink-0">
                      {m.avatar_url
                        ? <div className="relative w-10 h-10 rounded-full overflow-hidden"><Image src={m.avatar_url} alt={m.name} fill className="object-cover" sizes="40px" /></div>
                        : <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center text-white text-sm font-bold">{initials}</div>
                      }
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">{m.name}</p>
                      <p className="text-white/40 text-xs truncate">
                        {m.role}
                        <span
                          className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-semibold"
                          style={
                            m.type === "staff"
                              ? { background: "rgba(139,92,246,0.20)", color: "rgba(196,181,253,0.9)" }
                              : { background: "rgba(99,102,241,0.15)", color: "rgba(165,180,252,0.9)" }
                          }
                        >
                          {m.type === "staff" ? "Staff" : "Volunteer"}
                        </span>
                      </p>
                    </div>

                    <RowActions
                      onEdit={() => startEdit(m)}
                      deleteConfirm={deleteConfirm === m.id}
                      onConfirmDelete={() => handleDelete(m.id)}
                      onCancelDelete={() => setDeleteConfirm(null)}
                      onRequestDelete={() => setDeleteConfirm(m.id)}
                    />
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
