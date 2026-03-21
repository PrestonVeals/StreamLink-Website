"use client";

import { useState, useEffect, useRef } from "react";
import StreamersTab from "./StreamersTab";
import PartnersTab from "./PartnersTab";
import SponsorsTab from "./SponsorsTab";
import SettingsTab from "./SettingsTab";
import TeamTab from "./TeamTab";
import AnnouncementsTab from "./AnnouncementsTab";
import AuditTab from "./AuditTab";
import UsersTab from "./UsersTab";
import GameServersTab from "./GameServersTab";
import type { Streamer, TeamMember, Announcement, AuditEntry, GameServer } from "@/lib/db";
import type { AdminRole } from "@/lib/auth";

interface Partner {
  id: number; name: string; description: string | null;
  logo_url: string | null; website_url: string | null; created_at: string;
}

interface Sponsor {
  id: number; name: string; description: string | null; logo_url: string | null;
  website_url: string | null; tier: "gold" | "silver" | "bronze"; created_at: string;
}

interface AdminUserSafe {
  id: number; username: string; role: AdminRole; created_at: string; totp_enabled: boolean;
}

interface Props {
  initialStreamers: Streamer[];
  initialPartners: Partner[];
  initialSponsors: Sponsor[];
  initialSettings: Record<string, string>;
  initialTeam: TeamMember[];
  initialAnnouncements: Announcement[];
  initialAuditLog: AuditEntry[];
  initialAdminUsers: AdminUserSafe[];
  initialGameServers: GameServer[];
}

type Tab = "announcements" | "streamers" | "partners" | "sponsors" | "team" | "game-servers" | "settings" | "audit" | "users";
type LoginStep = "password" | "totp" | "setup-qr" | "setup-backup" | "setup-verify";

export default function AdminClient({
  initialStreamers, initialPartners, initialSponsors, initialSettings, initialTeam,
  initialAnnouncements, initialAuditLog, initialAdminUsers, initialGameServers,
}: Props) {
  const [authenticated, setAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [currentUser, setCurrentUser] = useState("");
  const [currentRole, setCurrentRole] = useState<AdminRole | "">("");
  const [activeTab, setActiveTab] = useState<Tab>("announcements");

  // Login state machine
  const [loginStep, setLoginStep] = useState<LoginStep>("password");
  const [username, setUsername] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [tempToken, setTempToken] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // TOTP verify step
  const [totpCode, setTotpCode] = useState("");
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [backupCodeInput, setBackupCodeInput] = useState("");
  const [totpRemaining, setTotpRemaining] = useState<number | null>(null);

  // Setup wizard
  const [setupSecret, setSetupSecret] = useState("");
  const [setupQrUrl, setSetupQrUrl] = useState("");
  const [setupBackupCodes, setSetupBackupCodes] = useState<string[]>([]);
  const [backupCodesSaved, setBackupCodesSaved] = useState(false);
  const [setupVerifyCode, setSetupVerifyCode] = useState("");
  const [secretVisible, setSecretVisible] = useState(false);

  const totpInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated) {
          setAuthenticated(true);
          setCurrentUser(data.username ?? "");
          setCurrentRole(data.role ?? "");
        }
      })
      .finally(() => setAuthChecked(true));
  }, []);

  // Auto-focus TOTP input when step changes
  useEffect(() => {
    if (loginStep === "totp" || loginStep === "setup-verify") {
      setTimeout(() => totpInputRef.current?.focus(), 50);
    }
  }, [loginStep]);

  // ── Password step ────────────────────────────────────────────────

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid username or password.");
        return;
      }
      setTempToken(data.tempToken);
      setPasswordInput("");

      if (data.requiresTotp) {
        setLoginStep("totp");
      } else if (data.requiresSetup) {
        await fetchSetupData(data.tempToken);
      }
    } catch {
      setAuthError("Login failed. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  }

  // ── TOTP verify step ─────────────────────────────────────────────

  async function handleTotpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const body: Record<string, string> = { tempToken };
      if (useBackupCode) {
        body.backupCode = backupCodeInput.trim();
      } else {
        body.code = totpCode.trim();
      }
      const res = await fetch("/api/admin/auth/totp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        await afterAuth();
      } else {
        if (data.rateLimited) {
          setAuthError("Too many attempts. Please log in again.");
          resetToPassword();
        } else {
          if (data.remaining !== undefined) setTotpRemaining(data.remaining);
          setAuthError(data.error || "Invalid code.");
        }
        setTotpCode("");
        setBackupCodeInput("");
      }
    } catch {
      setAuthError("Something went wrong. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  }

  // Auto-submit TOTP when 6 digits entered
  function handleTotpChange(val: string) {
    const digits = val.replace(/\D/g, "").slice(0, 6);
    setTotpCode(digits);
    if (digits.length === 6) {
      // Trigger submit
      setTimeout(() => {
        const form = totpInputRef.current?.closest("form");
        form?.requestSubmit();
      }, 0);
    }
  }

  // ── Setup wizard ─────────────────────────────────────────────────

  async function fetchSetupData(token: string) {
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/totp/setup", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setAuthError("Failed to start setup. Please log in again.");
        resetToPassword();
        return;
      }
      const data = await res.json();
      setSetupSecret(data.secret);
      setSetupQrUrl(data.qrUrl);
      setSetupBackupCodes(data.backupCodes);
      setLoginStep("setup-qr");
    } catch {
      setAuthError("Setup failed. Please try again.");
      resetToPassword();
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSetupVerify(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/totp/enable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tempToken,
          code: setupVerifyCode.trim(),
          secret: setupSecret,
          backupCodes: setupBackupCodes,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        await afterAuth();
      } else {
        setAuthError(data.error || "Invalid code.");
        setSetupVerifyCode("");
      }
    } catch {
      setAuthError("Something went wrong. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  }

  function downloadBackupCodes() {
    const text = `StreamLink Admin — Backup Codes\nGenerated: ${new Date().toLocaleString()}\n\n${setupBackupCodes.join("\n")}\n\nEach code can be used once. Store them safely.`;
    const a = document.createElement("a");
    a.href = "data:text/plain;charset=utf-8," + encodeURIComponent(text);
    a.download = "streamlink-backup-codes.txt";
    a.click();
  }

  // ── Shared helpers ────────────────────────────────────────────────

  async function afterAuth() {
    const me = await fetch("/api/admin/me").then(r => r.ok ? r.json() : null);
    setAuthenticated(true);
    setCurrentUser(me?.username ?? username);
    setCurrentRole(me?.role ?? "admin");
    setTempToken("");
    setUsername("");
  }

  function resetToPassword() {
    setLoginStep("password");
    setTempToken("");
    setTotpCode("");
    setBackupCodeInput("");
    setUseBackupCode(false);
    setTotpRemaining(null);
    setSetupSecret("");
    setSetupQrUrl("");
    setSetupBackupCodes([]);
    setBackupCodesSaved(false);
    setSetupVerifyCode("");
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setCurrentUser("");
    setCurrentRole("");
    resetToPassword();
    setAuthError("");
  }

  // ── Tab config ────────────────────────────────────────────────────

  const TABS: { id: Tab; label: string; superadminOnly?: boolean }[] = [
    { id: "announcements", label: "Announcements" },
    { id: "streamers",     label: "Creators"      },
    { id: "partners",      label: "Partners"      },
    { id: "sponsors",      label: "Sponsors"      },
    { id: "team",          label: "Our Team"      },
    { id: "game-servers",  label: "Game Servers"  },
    { id: "settings",      label: "Settings"      },
    { id: "audit",         label: "Audit Log"     },
    { id: "users",         label: "Users",        superadminOnly: true },
  ];

  const visibleTabs = TABS.filter(t => !t.superadminOnly || currentRole === "superadmin");

  // ── Loading state ──────────────────────────────────────────────────

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // ── Unauthenticated — multi-step login ─────────────────────────────

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="glass-card p-10 w-full max-w-md">

          {/* Header icon + title */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-purple-600/30 mb-4">
              <svg className="w-7 h-7 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-white">
              {loginStep === "password"      && "Admin Access"}
              {loginStep === "totp"          && "Two-Factor Auth"}
              {loginStep === "setup-qr"      && "Set Up Authenticator"}
              {loginStep === "setup-backup"  && "Save Backup Codes"}
              {loginStep === "setup-verify"  && "Confirm Setup"}
            </h1>
            <p className="text-white/50 text-sm mt-1">
              {loginStep === "password"      && "Sign in to manage StreamLink"}
              {loginStep === "totp"          && `Signed in as ${username || "admin"}`}
              {loginStep === "setup-qr"      && "Scan the QR code with your authenticator app"}
              {loginStep === "setup-backup"  && "Store these codes somewhere safe"}
              {loginStep === "setup-verify"  && "Enter the 6-digit code from your authenticator"}
            </p>
          </div>

          {/* ── Password step ── */}
          {loginStep === "password" && (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <input
                type="text"
                className="input-glass"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
                autoComplete="username"
              />
              <input
                type="password"
                className="input-glass"
                placeholder="Password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                autoComplete="current-password"
              />
              {authError && <p className="text-red-400 text-sm text-center">{authError}</p>}
              <button type="submit" className="btn-primary" disabled={authLoading}>
                {authLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          )}

          {/* ── TOTP verify step ── */}
          {loginStep === "totp" && (
            <form onSubmit={handleTotpSubmit} className="flex flex-col gap-4">
              {!useBackupCode ? (
                <>
                  <div className="text-center">
                    <p className="text-white/60 text-sm mb-3">
                      Enter the 6-digit code from your authenticator app.
                    </p>
                    <input
                      ref={totpInputRef}
                      type="text"
                      inputMode="numeric"
                      pattern="\d{6}"
                      maxLength={6}
                      className="input-glass text-center text-2xl tracking-widest font-mono w-48 mx-auto"
                      placeholder="000000"
                      value={totpCode}
                      onChange={(e) => handleTotpChange(e.target.value)}
                      autoComplete="one-time-code"
                    />
                  </div>
                  <button
                    type="button"
                    className="text-purple-400 text-sm underline underline-offset-2 text-center"
                    onClick={() => { setUseBackupCode(true); setTotpCode(""); setAuthError(""); setTotpRemaining(null); }}
                  >
                    Use a backup code instead
                  </button>
                </>
              ) : (
                <>
                  <div className="text-center">
                    <p className="text-white/60 text-sm mb-3">
                      Enter one of your backup codes (format: XXXX-XXXX).
                    </p>
                    <input
                      type="text"
                      className="input-glass text-center font-mono"
                      placeholder="XXXX-XXXX"
                      value={backupCodeInput}
                      onChange={(e) => setBackupCodeInput(e.target.value)}
                      autoFocus
                    />
                  </div>
                  <button
                    type="button"
                    className="text-purple-400 text-sm underline underline-offset-2 text-center"
                    onClick={() => { setUseBackupCode(false); setBackupCodeInput(""); setAuthError(""); setTotpRemaining(null); }}
                  >
                    Use authenticator app instead
                  </button>
                </>
              )}

              {authError && (
                <p className="text-red-400 text-sm text-center">
                  {authError}
                  {totpRemaining !== null && totpRemaining > 0 && (
                    <span className="block text-xs text-red-400/70 mt-0.5">{totpRemaining} attempt{totpRemaining !== 1 ? "s" : ""} remaining</span>
                  )}
                </p>
              )}

              <button type="submit" className="btn-primary" disabled={authLoading || (!useBackupCode && totpCode.length !== 6)}>
                {authLoading ? "Verifying..." : "Verify"}
              </button>
              <button type="button" onClick={resetToPassword} className="btn-secondary text-sm">
                Back to login
              </button>
            </form>
          )}

          {/* ── Setup: QR code step ── */}
          {loginStep === "setup-qr" && (
            <div className="flex flex-col gap-5">
              <div
                className="rounded-xl p-4 text-sm"
                style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.18)", color: "rgba(196,181,253,0.85)" }}
              >
                Your account requires two-factor authentication. Scan this QR code with <strong>Google Authenticator</strong>, <strong>Authy</strong>, or <strong>1Password</strong>.
              </div>

              {setupQrUrl && (
                <div className="flex justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={setupQrUrl}
                    alt="TOTP QR code"
                    width={220}
                    height={220}
                    className="rounded-xl bg-white p-2"
                  />
                </div>
              )}

              {/* Manual secret */}
              <div>
                <button
                  type="button"
                  className="text-purple-400 text-xs underline underline-offset-2 mb-2"
                  onClick={() => setSecretVisible(v => !v)}
                >
                  {secretVisible ? "Hide" : "Can't scan? Enter manually"}
                </button>
                {secretVisible && (
                  <div
                    className="rounded-lg px-3 py-2 font-mono text-sm break-all select-all"
                    style={{ background: "rgba(0,0,0,0.25)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(196,181,253,0.9)" }}
                  >
                    {setupSecret}
                  </div>
                )}
              </div>

              {authError && <p className="text-red-400 text-sm text-center">{authError}</p>}

              <button
                className="btn-primary"
                onClick={() => setLoginStep("setup-backup")}
              >
                Next — Save Backup Codes
              </button>
            </div>
          )}

          {/* ── Setup: backup codes step ── */}
          {loginStep === "setup-backup" && (
            <div className="flex flex-col gap-5">
              <p className="text-white/60 text-sm">
                Save these backup codes. Each one can be used once if you lose access to your authenticator app.
              </p>

              <div className="grid grid-cols-2 gap-2">
                {setupBackupCodes.map((code) => (
                  <div
                    key={code}
                    className="rounded-lg px-3 py-2 font-mono text-sm text-center"
                    style={{ background: "rgba(0,0,0,0.25)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(196,181,253,0.9)" }}
                  >
                    {code}
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="btn-secondary text-sm"
                onClick={downloadBackupCodes}
              >
                Download codes as text file
              </button>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-0.5 accent-purple-500"
                  checked={backupCodesSaved}
                  onChange={(e) => setBackupCodesSaved(e.target.checked)}
                />
                <span className="text-white/70 text-sm">I have saved my backup codes in a safe place</span>
              </label>

              {authError && <p className="text-red-400 text-sm text-center">{authError}</p>}

              <button
                className="btn-primary"
                disabled={!backupCodesSaved}
                onClick={() => setLoginStep("setup-verify")}
              >
                Continue
              </button>
            </div>
          )}

          {/* ── Setup: verify code step ── */}
          {loginStep === "setup-verify" && (
            <form onSubmit={handleSetupVerify} className="flex flex-col gap-4">
              <p className="text-white/60 text-sm text-center">
                Enter the 6-digit code from your authenticator app to confirm setup.
              </p>
              <input
                ref={totpInputRef}
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                className="input-glass text-center text-2xl tracking-widest font-mono"
                placeholder="000000"
                value={setupVerifyCode}
                onChange={(e) => setSetupVerifyCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                autoComplete="one-time-code"
              />
              {authError && <p className="text-red-400 text-sm text-center">{authError}</p>}
              <button
                type="submit"
                className="btn-primary"
                disabled={authLoading || setupVerifyCode.length !== 6}
              >
                {authLoading ? "Activating..." : "Activate 2FA & Sign In"}
              </button>
              <button type="button" onClick={() => setLoginStep("setup-backup")} className="btn-secondary text-sm">
                Back
              </button>
            </form>
          )}

        </div>
      </div>
    );
  }

  // ── Authenticated panel ────────────────────────────────────────────

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-white to-purple-300 bg-clip-text text-transparent mb-1">
            Admin Panel
          </h1>
          <p className="text-white/50">
            Signed in as <span className="text-purple-400">{currentUser}</span>
            {currentRole === "superadmin" && (
              <span className="ml-2 text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.25)", color: "rgba(252,211,77,0.85)" }}>
                Superadmin
              </span>
            )}
          </p>
        </div>
        <button onClick={handleLogout} className="btn-secondary text-sm">Log Out</button>
      </div>

      {/* Stats overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { label: "Creators",     value: initialStreamers.length,                           color: "rgba(139,92,246," },
          { label: "Team Members", value: initialTeam.length,                                color: "rgba(99,102,241,"  },
          { label: "Live Anncts",  value: initialAnnouncements.filter(a => a.active).length, color: "rgba(16,185,129,"  },
          { label: "Partners",     value: initialPartners.length,                            color: "rgba(245,158,11,"  },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl px-4 py-3 flex items-center justify-between"
            style={{ background: `${stat.color}0.10)`, border: `1px solid ${stat.color}0.20)` }}
          >
            <span className="text-xs font-medium" style={{ color: "rgba(255,255,255,0.45)" }}>{stat.label}</span>
            <span className="text-2xl font-bold" style={{ color: `${stat.color}0.95)` }}>{stat.value}</span>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div className="flex flex-wrap gap-1 mb-8 p-1 rounded-xl w-fit" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
            style={
              activeTab === tab.id
                ? { background: "rgba(139,92,246,0.25)", color: "rgba(196,181,253,1)", boxShadow: "inset 0 1px 0 rgba(167,139,250,0.15)" }
                : { color: "rgba(255,255,255,0.45)" }
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div key={activeTab} className="animate-tab-in">
        {activeTab === "announcements" && <AnnouncementsTab initialAnnouncements={initialAnnouncements} />}
        {activeTab === "streamers"     && <StreamersTab     initialStreamers={initialStreamers} />}
        {activeTab === "partners"      && <PartnersTab      initialPartners={initialPartners} />}
        {activeTab === "sponsors"      && <SponsorsTab      initialSponsors={initialSponsors} />}
        {activeTab === "team"          && <TeamTab          initialTeam={initialTeam} />}
        {activeTab === "settings"      && <SettingsTab      initialSettings={initialSettings} currentRole={currentRole} />}
        {activeTab === "audit"         && <AuditTab         initialLog={initialAuditLog} />}
        {activeTab === "game-servers"  && <GameServersTab   initialServers={initialGameServers} />}
        {activeTab === "users" && currentRole === "superadmin" && (
          <UsersTab initialUsers={initialAdminUsers} currentUsername={currentUser} />
        )}
      </div>
    </div>
  );
}
