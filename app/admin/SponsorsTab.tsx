"use client";

import { useState } from "react";
import Image from "next/image";
import { FF, Toast, RowActions } from "./StreamersTab";

type SponsorTier = "gold" | "silver" | "bronze";

interface Sponsor {
  id: number; name: string; description: string | null; logo_url: string | null;
  website_url: string | null; tier: SponsorTier; created_at: string;
}

const empty = { name: "", description: "", logo_url: "", website_url: "", tier: "bronze" as SponsorTier };

const TIER_LABELS: Record<SponsorTier, string> = { gold: "🥇 Gold", silver: "🥈 Silver", bronze: "🥉 Bronze" };

export default function SponsorsTab({ initialSponsors }: { initialSponsors: Sponsor[] }) {
  const [sponsors, setSponsors] = useState<Sponsor[]>(initialSponsors);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: true });
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  async function refresh() {
    const res = await fetch("/api/sponsors");
    if (res.ok) setSponsors(await res.json());
  }

  function startEdit(s: Sponsor) {
    setEditingId(s.id);
    setForm({ name: s.name, description: s.description || "", logo_url: s.logo_url || "", website_url: s.website_url || "", tier: s.tier });
  }

  function cancelEdit() { setEditingId(null); setForm(empty); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { setMsg({ text: "Name is required.", ok: false }); return; }
    setSaving(true);
    try {
      const payload = { name: form.name.trim(), description: form.description.trim() || null, logo_url: form.logo_url || null, website_url: form.website_url || null, tier: form.tier };
      const res = await fetch(editingId !== null ? `/api/sponsors/${editingId}` : "/api/sponsors", { method: editingId !== null ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error((await res.json()).error || "Failed");
      setMsg({ text: editingId !== null ? "Sponsor updated!" : "Sponsor added!", ok: true });
      setEditingId(null); setForm(empty);
      await refresh();
    } catch (err: unknown) { setMsg({ text: err instanceof Error ? err.message : "Something went wrong.", ok: false }); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/sponsors/${id}`, { method: "DELETE" });
    if (res.ok) { setMsg({ text: "Sponsor removed.", ok: true }); setDeleteConfirm(null); if (editingId === id) cancelEdit(); await refresh(); }
    else setMsg({ text: "Failed to delete.", ok: false });
  }

  return (
    <>
      {msg.text && <Toast msg={msg.text} ok={msg.ok} onDone={() => setMsg({ text: "", ok: true })} />}
      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2">
          <div className="glass-card p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-white mb-5">{editingId !== null ? "Edit Sponsor" : "Add Sponsor"}</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <FF label="Name *"><input className="input-glass" placeholder="Sponsor name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></FF>
              <FF label="Description"><textarea className="input-glass resize-none" rows={3} placeholder="Short description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></FF>
              <FF label="Tier">
                <select className="input-glass" value={form.tier} onChange={e => setForm({ ...form, tier: e.target.value as SponsorTier })}>
                  <option value="gold">Gold</option>
                  <option value="silver">Silver</option>
                  <option value="bronze">Bronze</option>
                </select>
              </FF>
              <FF label="Logo URL"><input className="input-glass" placeholder="https://..." value={form.logo_url} onChange={e => setForm({ ...form, logo_url: e.target.value })} /></FF>
              <FF label="Website URL"><input className="input-glass" placeholder="https://..." value={form.website_url} onChange={e => setForm({ ...form, website_url: e.target.value })} /></FF>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? "Saving..." : editingId !== null ? "Update" : "Add Sponsor"}</button>
                {editingId !== null && <button type="button" onClick={cancelEdit} className="btn-secondary">Cancel</button>}
              </div>
            </form>
          </div>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-lg font-semibold text-white mb-5">Sponsors <span className="ml-1 text-sm font-normal text-white/40">({sponsors.length})</span></h2>
          {sponsors.length === 0 ? (
            <div className="glass-card p-10 text-center text-white/40">No sponsors yet.</div>
          ) : (
            <div className="flex flex-col gap-3">
              {sponsors.map((s) => {
                const initials = s.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
                return (
                  <div key={s.id} className={`glass-card p-4 flex items-center gap-4 transition-all duration-300 ${editingId === s.id ? "border-purple-500/40 bg-purple-500/10" : ""}`}>
                    {s.logo_url ? (
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0"><Image src={s.logo_url} alt={s.name} fill className="object-contain" sizes="40px" /></div>
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">{initials}</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">{s.name}</p>
                      <p className="text-white/40 text-xs">{TIER_LABELS[s.tier]}</p>
                    </div>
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
