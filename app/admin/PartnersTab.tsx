"use client";

import { useState } from "react";
import Image from "next/image";
import { FF, Toast, RowActions } from "./StreamersTab";

interface Partner {
  id: number; name: string; description: string | null;
  logo_url: string | null; website_url: string | null; created_at: string;
}

const empty = { name: "", description: "", logo_url: "", website_url: "" };

export default function PartnersTab({ initialPartners }: { initialPartners: Partner[] }) {
  const [partners, setPartners] = useState<Partner[]>(initialPartners);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: true });
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  async function refresh() {
    const res = await fetch("/api/partners");
    if (res.ok) setPartners(await res.json());
  }

  function startEdit(p: Partner) {
    setEditingId(p.id);
    setForm({ name: p.name, description: p.description || "", logo_url: p.logo_url || "", website_url: p.website_url || "" });
  }

  function cancelEdit() { setEditingId(null); setForm(empty); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { setMsg({ text: "Name is required.", ok: false }); return; }
    setSaving(true);
    try {
      const payload = { name: form.name.trim(), description: form.description || null, logo_url: form.logo_url || null, website_url: form.website_url || null };
      const res = await fetch(editingId !== null ? `/api/partners/${editingId}` : "/api/partners", { method: editingId !== null ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error((await res.json()).error || "Failed");
      setMsg({ text: editingId !== null ? "Partner updated!" : "Partner added!", ok: true });
      setEditingId(null); setForm(empty);
      await refresh();
    } catch (err: unknown) { setMsg({ text: err instanceof Error ? err.message : "Something went wrong.", ok: false }); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/partners/${id}`, { method: "DELETE" });
    if (res.ok) { setMsg({ text: "Partner removed.", ok: true }); setDeleteConfirm(null); if (editingId === id) cancelEdit(); await refresh(); }
    else setMsg({ text: "Failed to delete.", ok: false });
  }

  return (
    <>
      {msg.text && <Toast msg={msg.text} ok={msg.ok} onDone={() => setMsg({ text: "", ok: true })} />}
      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2">
          <div className="glass-card p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-white mb-5">{editingId !== null ? "Edit Partner" : "Add Partner"}</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <FF label="Name *"><input className="input-glass" placeholder="Partner name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></FF>
              <FF label="Description"><textarea className="input-glass resize-none" rows={3} placeholder="Short description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></FF>
              <FF label="Logo URL"><input className="input-glass" placeholder="https://..." value={form.logo_url} onChange={e => setForm({ ...form, logo_url: e.target.value })} /></FF>
              <FF label="Website URL"><input className="input-glass" placeholder="https://..." value={form.website_url} onChange={e => setForm({ ...form, website_url: e.target.value })} /></FF>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? "Saving..." : editingId !== null ? "Update" : "Add Partner"}</button>
                {editingId !== null && <button type="button" onClick={cancelEdit} className="btn-secondary">Cancel</button>}
              </div>
            </form>
          </div>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-lg font-semibold text-white mb-5">Partners <span className="ml-1 text-sm font-normal text-white/40">({partners.length})</span></h2>
          {partners.length === 0 ? (
            <div className="glass-card p-10 text-center text-white/40">No partners yet.</div>
          ) : (
            <div className="flex flex-col gap-3">
              {partners.map((p) => {
                const initials = p.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
                return (
                  <div key={p.id} className={`glass-card p-4 flex items-center gap-4 transition-all duration-300 ${editingId === p.id ? "border-purple-500/40 bg-purple-500/10" : ""}`}>
                    {p.logo_url ? (
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0"><Image src={p.logo_url} alt={p.name} fill className="object-contain" sizes="40px" /></div>
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">{initials}</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">{p.name}</p>
                      {p.website_url && <p className="text-white/40 text-xs truncate">{p.website_url}</p>}
                    </div>
                    <RowActions onEdit={() => startEdit(p)} deleteConfirm={deleteConfirm === p.id} onConfirmDelete={() => handleDelete(p.id)} onCancelDelete={() => setDeleteConfirm(null)} onRequestDelete={() => setDeleteConfirm(p.id)} />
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
