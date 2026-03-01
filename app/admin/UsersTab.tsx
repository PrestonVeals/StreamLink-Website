"use client";

import { useState } from "react";
import { FF, Toast, RowActions } from "./StreamersTab";
import type { AdminRole } from "@/lib/auth";

interface AdminUserSafe {
  id: number;
  username: string;
  role: AdminRole;
  created_at: string;
  totp_enabled: boolean;
}

const emptyForm = { username: "", password: "", role: "admin" as AdminRole };

export default function UsersTab({
  initialUsers,
  currentUsername,
}: {
  initialUsers: AdminUserSafe[];
  currentUsername: string;
}) {
  const [users, setUsers] = useState<AdminUserSafe[]>(initialUsers);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [resetting2FA, setResetting2FA] = useState<number | null>(null);

  async function refresh() {
    const res = await fetch("/api/admin/users");
    if (res.ok) setUsers(await res.json());
  }

  function startEdit(u: AdminUserSafe) {
    setEditingId(u.id);
    setForm({ username: u.username, password: "", role: u.role });
  }

  function cancelEdit() { setEditingId(null); setForm(emptyForm); setError(""); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!form.username.trim()) { setError("Username is required."); return; }
    if (editingId === null && !form.password.trim()) { setError("Password is required."); return; }
    setSaving(true);
    try {
      if (editingId !== null) {
        const payload: Record<string, string> = { role: form.role };
        if (form.password.trim()) payload.password = form.password;
        const res = await fetch(`/api/admin/users/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error((await res.json()).error || "Failed");
        setSuccess("User updated!");
      } else {
        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: form.username.trim(), password: form.password, role: form.role }),
        });
        if (!res.ok) throw new Error((await res.json()).error || "Failed");
        setSuccess("User created!");
      }
      setEditingId(null); setForm(emptyForm);
      await refresh();
    } catch (err: unknown) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("User removed."); setDeleteConfirm(null);
      if (editingId === id) cancelEdit();
      await refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Failed to delete.");
    }
  }

  async function handleReset2FA(username: string) {
    setError(""); setSuccess("");
    const res = await fetch("/api/admin/totp/disable", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setSuccess(`2FA reset for ${username}. They'll be prompted to set it up on next login.`);
      await refresh();
    } else {
      setError(data.error || "Failed to reset 2FA.");
    }
    setResetting2FA(null);
  }

  return (
    <>
      {(success || error) && <Toast msg={success || error} ok={!!success} onDone={() => { setSuccess(""); setError(""); }} />}
      <div className="grid lg:grid-cols-5 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <div className="glass-card p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-white mb-1">{editingId !== null ? "Edit User" : "Add User"}</h2>
            {editingId === null && (
              <p className="text-white/40 text-sm mb-5">New accounts must complete 2FA setup before accessing the panel.</p>
            )}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-5">
              <FF label="Username *">
                <input
                  className="input-glass"
                  placeholder="username"
                  value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  disabled={editingId !== null}
                  required
                />
              </FF>
              <FF label={editingId !== null ? "New Password (leave blank to keep)" : "Password *"}>
                <input
                  className="input-glass"
                  type="password"
                  placeholder={editingId !== null ? "Leave blank to keep current" : "Password"}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  autoComplete="new-password"
                />
              </FF>
              <FF label="Role">
                <select
                  className="input-glass"
                  value={form.role}
                  onChange={e => setForm({ ...form, role: e.target.value as AdminRole })}
                >
                  <option value="admin">Admin</option>
                  <option value="superadmin">Superadmin</option>
                </select>
              </FF>
              <div
                className="text-xs rounded-lg px-3 py-2.5"
                style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.15)", color: "rgba(196,181,253,0.7)" }}
              >
                <span className="font-semibold">Superadmin</span> — can manage users, backup/restore<br />
                <span className="font-semibold">Admin</span> — can manage all content
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? "Saving..." : editingId !== null ? "Update" : "Create User"}
                </button>
                {editingId !== null && <button type="button" onClick={cancelEdit} className="btn-secondary">Cancel</button>}
              </div>
            </form>
          </div>
        </div>

        {/* List */}
        <div className="lg:col-span-3">
          <h2 className="text-lg font-semibold text-white mb-5">
            Admin Users <span className="ml-1 text-sm font-normal text-white/40">({users.length})</span>
          </h2>
          {users.length === 0 ? (
            <div className="glass-card p-10 text-center text-white/40">No users found.</div>
          ) : (
            <div className="flex flex-col gap-3">
              {users.map((u) => (
                <div
                  key={u.id}
                  className={`glass-card p-4 flex items-center gap-4 transition-all duration-300 ${editingId === u.id ? "border-purple-500/40 bg-purple-500/10" : ""}`}
                >
                  <div
                    className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold"
                    style={{
                      background: u.role === "superadmin" ? "rgba(245,158,11,0.15)" : "rgba(139,92,246,0.15)",
                      border: u.role === "superadmin" ? "1px solid rgba(245,158,11,0.30)" : "1px solid rgba(139,92,246,0.30)",
                      color: u.role === "superadmin" ? "rgba(252,211,77,0.9)" : "rgba(196,181,253,0.9)",
                    }}
                  >
                    {u.username.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-white font-medium truncate">{u.username}</p>
                      {/* 2FA badge */}
                      {u.totp_enabled ? (
                        <span
                          className="text-xs px-1.5 py-0.5 rounded-full font-medium"
                          style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)", color: "rgba(52,211,153,0.9)" }}
                        >
                          2FA ✓
                        </span>
                      ) : (
                        <span
                          className="text-xs px-1.5 py-0.5 rounded-full font-medium"
                          style={{ background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.25)", color: "rgba(252,211,77,0.85)" }}
                        >
                          Setup required
                        </span>
                      )}
                    </div>
                    <p className="text-xs" style={{ color: u.role === "superadmin" ? "rgba(252,211,77,0.6)" : "rgba(196,181,253,0.5)" }}>
                      {u.role === "superadmin" ? "Superadmin" : "Admin"}
                    </p>
                  </div>

                  {/* Reset 2FA button — superadmin only, not for self */}
                  {u.totp_enabled && u.username !== currentUsername && (
                    <div className="flex-shrink-0">
                      {resetting2FA === u.id ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-white/50">Reset 2FA?</span>
                          <button
                            onClick={() => handleReset2FA(u.username)}
                            className="text-xs px-2 py-1 rounded-lg font-medium"
                            style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.30)", color: "rgba(252,165,165,0.9)" }}
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setResetting2FA(null)}
                            className="text-xs px-2 py-1 rounded-lg font-medium"
                            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.10)", color: "rgba(255,255,255,0.5)" }}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setResetting2FA(u.id)}
                          className="text-xs px-2 py-1 rounded-lg font-medium"
                          style={{ background: "rgba(245,158,11,0.10)", border: "1px solid rgba(245,158,11,0.20)", color: "rgba(252,211,77,0.75)" }}
                        >
                          Reset 2FA
                        </button>
                      )}
                    </div>
                  )}

                  <RowActions
                    onEdit={() => startEdit(u)}
                    deleteConfirm={deleteConfirm === u.id}
                    onConfirmDelete={() => handleDelete(u.id)}
                    onCancelDelete={() => setDeleteConfirm(null)}
                    onRequestDelete={() => setDeleteConfirm(u.id)}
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
