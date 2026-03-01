"use client";

import { useState, useRef } from "react";
import { FF } from "./StreamersTab";
import type { AdminRole } from "@/lib/auth";

interface Props {
  initialSettings: Record<string, string>;
  currentRole: AdminRole | "";
}

const ABOUT_DEFAULTS = {
  about_heading: "One team. Every game.",
  about_tagline: "StreamLink is a multi-game stream team — a crew of creators and players who stream, grind, and grow together.",
  about_mission: "Stream teams shouldn't be built for one game or one platform. We built StreamLink to be a home for creators and players across every game — starting casual, growing into something real. One team. Every platform.",
  about_f1_title: "Connect",
  about_f1_desc: "Find your teammates and fellow creators across every major platform. One place to see who's on the team and how to get involved.",
  about_f2_title: "Collaborate",
  about_f2_desc: "From chill sessions to coordinated streams, StreamLink brings the team together — no matter the game.",
  about_f3_title: "Grow",
  about_f3_desc: "Level up together. Whether you're building an audience or just finding your footing, the team grows with you.",
};

export default function SettingsTab({ initialSettings, currentRole }: Props) {
  const [merchUrl, setMerchUrl] = useState(initialSettings.merch_url ?? "");
  const [socials, setSocials] = useState({
    discord_url:   initialSettings.discord_url   ?? "",
    twitter_url:   initialSettings.twitter_url   ?? "",
    youtube_url:   initialSettings.youtube_url   ?? "",
    twitch_url:    initialSettings.twitch_url    ?? "",
    instagram_url: initialSettings.instagram_url ?? "",
    facebook_url:  initialSettings.facebook_url  ?? "",
  });
  const [savingSocials, setSavingSocials] = useState(false);
  const [socialsMsg, setSocialsMsg] = useState({ text: "", ok: true });
  const [about, setAbout] = useState({
    about_heading:  initialSettings.about_heading  || ABOUT_DEFAULTS.about_heading,
    about_tagline:  initialSettings.about_tagline  || ABOUT_DEFAULTS.about_tagline,
    about_mission:  initialSettings.about_mission  || ABOUT_DEFAULTS.about_mission,
    about_f1_title: initialSettings.about_f1_title || ABOUT_DEFAULTS.about_f1_title,
    about_f1_desc:  initialSettings.about_f1_desc  || ABOUT_DEFAULTS.about_f1_desc,
    about_f2_title: initialSettings.about_f2_title || ABOUT_DEFAULTS.about_f2_title,
    about_f2_desc:  initialSettings.about_f2_desc  || ABOUT_DEFAULTS.about_f2_desc,
    about_f3_title: initialSettings.about_f3_title || ABOUT_DEFAULTS.about_f3_title,
    about_f3_desc:  initialSettings.about_f3_desc  || ABOUT_DEFAULTS.about_f3_desc,
  });

  const [savingMerch, setSavingMerch] = useState(false);
  const [savingAbout, setSavingAbout] = useState(false);
  const [merchMsg, setMerchMsg] = useState({ text: "", ok: true });
  const [aboutMsg, setAboutMsg] = useState({ text: "", ok: true });

  // Backup / Restore state
  const [backupLoading, setBackupLoading] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState({ text: "", ok: true });
  const [restoring, setRestoring] = useState(false);
  const restoreRef = useRef<HTMLInputElement>(null);

  async function saveSocials(e: React.FormEvent) {
    e.preventDefault();
    setSavingSocials(true);
    try {
      const res = await fetch("/api/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(socials) });
      if (!res.ok) throw new Error();
      setSocialsMsg({ text: "Saved!", ok: true });
    } catch { setSocialsMsg({ text: "Failed to save.", ok: false }); }
    finally { setSavingSocials(false); setTimeout(() => setSocialsMsg({ text: "", ok: true }), 4000); }
  }

  async function saveMerch(e: React.FormEvent) {
    e.preventDefault();
    setSavingMerch(true);
    try {
      const res = await fetch("/api/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ merch_url: merchUrl }) });
      if (!res.ok) throw new Error();
      setMerchMsg({ text: "Saved!", ok: true });
    } catch { setMerchMsg({ text: "Failed to save.", ok: false }); }
    finally { setSavingMerch(false); setTimeout(() => setMerchMsg({ text: "", ok: true }), 4000); }
  }

  async function saveAbout(e: React.FormEvent) {
    e.preventDefault();
    setSavingAbout(true);
    try {
      const res = await fetch("/api/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(about) });
      if (!res.ok) throw new Error();
      setAboutMsg({ text: "About Us saved!", ok: true });
    } catch { setAboutMsg({ text: "Failed to save.", ok: false }); }
    finally { setSavingAbout(false); setTimeout(() => setAboutMsg({ text: "", ok: true }), 4000); }
  }

  async function downloadBackup() {
    setBackupLoading(true);
    try {
      const res = await fetch("/api/admin/backup");
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `streamlink-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setRestoreMsg({ text: "Backup download failed.", ok: false });
      setTimeout(() => setRestoreMsg({ text: "", ok: true }), 4000);
    } finally { setBackupLoading(false); }
  }

  function handleRestoreFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const data = JSON.parse(evt.target?.result as string);
        setRestoring(true);
        const res = await fetch("/api/admin/backup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error((await res.json()).error || "Failed");
        setRestoreMsg({ text: "Backup restored! Refresh the page to see changes.", ok: true });
      } catch (err: unknown) {
        setRestoreMsg({ text: err instanceof Error ? err.message : "Restore failed.", ok: false });
      } finally {
        setRestoring(false);
        if (restoreRef.current) restoreRef.current.value = "";
        setTimeout(() => setRestoreMsg({ text: "", ok: true }), 6000);
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="flex flex-col gap-8 max-w-2xl">

      {/* Backup & Restore — superadmin only */}
      {currentRole === "superadmin" && (
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-1">Backup & Restore</h2>
          <p className="text-white/40 text-sm mb-6">Download a full JSON backup of all site data, or restore from a previous backup.</p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={downloadBackup}
              disabled={backupLoading}
              className="btn-secondary text-sm"
            >
              {backupLoading ? "Downloading…" : "Download Backup"}
            </button>
            <label className="btn-secondary text-sm cursor-pointer">
              {restoring ? "Restoring…" : "Restore from File"}
              <input
                ref={restoreRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleRestoreFile}
                disabled={restoring}
              />
            </label>
          </div>
          {restoreMsg.text && (
            <p className={`mt-3 text-sm ${restoreMsg.ok ? "text-green-400" : "text-red-400"}`}>{restoreMsg.text}</p>
          )}
        </div>
      )}

      {/* Merch URL */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-1">Merch Store</h2>
        <p className="text-white/40 text-sm mb-6">The /merch page redirects visitors to this URL. Leave blank to show a coming soon page.</p>
        <form onSubmit={saveMerch} className="flex flex-col gap-4">
          <FF label="Merch Store URL">
            <input className="input-glass" placeholder="https://your-store.com" value={merchUrl} onChange={e => setMerchUrl(e.target.value)} />
          </FF>
          {merchMsg.text && <p className={`text-sm ${merchMsg.ok ? "text-green-400" : "text-red-400"}`}>{merchMsg.text}</p>}
          <button type="submit" disabled={savingMerch} className="btn-primary w-fit">{savingMerch ? "Saving..." : "Save"}</button>
        </form>
      </div>

      {/* Social Links */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-1">Social Links</h2>
        <p className="text-white/40 text-sm mb-6">These appear as icons in the site footer. Leave blank to hide.</p>
        <form onSubmit={saveSocials} className="flex flex-col gap-4">
          <FF label="Discord Invite URL">
            <input className="input-glass" placeholder="https://discord.gg/your-invite" value={socials.discord_url} onChange={e => setSocials({ ...socials, discord_url: e.target.value })} />
          </FF>
          <FF label="Twitter / X URL">
            <input className="input-glass" placeholder="https://x.com/yourhandle" value={socials.twitter_url} onChange={e => setSocials({ ...socials, twitter_url: e.target.value })} />
          </FF>
          <FF label="YouTube URL">
            <input className="input-glass" placeholder="https://youtube.com/@yourchannel" value={socials.youtube_url} onChange={e => setSocials({ ...socials, youtube_url: e.target.value })} />
          </FF>
          <FF label="Twitch URL">
            <input className="input-glass" placeholder="https://twitch.tv/yourchannel" value={socials.twitch_url} onChange={e => setSocials({ ...socials, twitch_url: e.target.value })} />
          </FF>
          <FF label="Instagram URL">
            <input className="input-glass" placeholder="https://instagram.com/yourhandle" value={socials.instagram_url} onChange={e => setSocials({ ...socials, instagram_url: e.target.value })} />
          </FF>
          <FF label="Facebook URL">
            <input className="input-glass" placeholder="https://facebook.com/yourpage" value={socials.facebook_url} onChange={e => setSocials({ ...socials, facebook_url: e.target.value })} />
          </FF>
          {socialsMsg.text && <p className={`text-sm ${socialsMsg.ok ? "text-green-400" : "text-red-400"}`}>{socialsMsg.text}</p>}
          <button type="submit" disabled={savingSocials} className="btn-primary w-fit">{savingSocials ? "Saving..." : "Save"}</button>
        </form>
      </div>

      {/* About Us content */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-1">About Us Page</h2>
        <p className="text-white/40 text-sm mb-6">Edit the content shown on the /about page.</p>
        <form onSubmit={saveAbout} className="flex flex-col gap-5">

          <Section label="Hero">
            <FF label="Heading"><input className="input-glass" value={about.about_heading} onChange={e => setAbout({ ...about, about_heading: e.target.value })} /></FF>
            <FF label="Tagline"><textarea className="input-glass resize-none" rows={2} value={about.about_tagline} onChange={e => setAbout({ ...about, about_tagline: e.target.value })} /></FF>
          </Section>

          <Section label="Mission">
            <FF label="Mission Text"><textarea className="input-glass resize-none" rows={4} value={about.about_mission} onChange={e => setAbout({ ...about, about_mission: e.target.value })} /></FF>
          </Section>

          <Section label="Feature 1 — Connect">
            <FF label="Title"><input className="input-glass" value={about.about_f1_title} onChange={e => setAbout({ ...about, about_f1_title: e.target.value })} /></FF>
            <FF label="Description"><textarea className="input-glass resize-none" rows={2} value={about.about_f1_desc} onChange={e => setAbout({ ...about, about_f1_desc: e.target.value })} /></FF>
          </Section>

          <Section label="Feature 2 — Collaborate">
            <FF label="Title"><input className="input-glass" value={about.about_f2_title} onChange={e => setAbout({ ...about, about_f2_title: e.target.value })} /></FF>
            <FF label="Description"><textarea className="input-glass resize-none" rows={2} value={about.about_f2_desc} onChange={e => setAbout({ ...about, about_f2_desc: e.target.value })} /></FF>
          </Section>

          <Section label="Feature 3 — Grow">
            <FF label="Title"><input className="input-glass" value={about.about_f3_title} onChange={e => setAbout({ ...about, about_f3_title: e.target.value })} /></FF>
            <FF label="Description"><textarea className="input-glass resize-none" rows={2} value={about.about_f3_desc} onChange={e => setAbout({ ...about, about_f3_desc: e.target.value })} /></FF>
          </Section>

          {aboutMsg.text && <p className={`text-sm ${aboutMsg.ok ? "text-green-400" : "text-red-400"}`}>{aboutMsg.text}</p>}
          <button type="submit" disabled={savingAbout} className="btn-primary w-fit">{savingAbout ? "Saving..." : "Save About Us"}</button>
        </form>
      </div>

    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-semibold text-white/40 uppercase tracking-wider border-b border-white/10 pb-2">{label}</p>
      {children}
    </div>
  );
}
