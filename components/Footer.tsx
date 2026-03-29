import Link from "next/link";
import { getSetting } from "@/lib/db";
import FooterSocialIcons from "./FooterSocialIcons";

const SOCIAL_KEYS = [
  { key: "discord_url",   label: "Discord"   },
  { key: "twitter_url",   label: "X/Twitter" },
  { key: "youtube_url",   label: "YouTube"   },
  { key: "twitch_url",    label: "Twitch"    },
  { key: "instagram_url", label: "Instagram" },
  { key: "facebook_url",  label: "Facebook"  },
];

export default function Footer() {
  const socialLinks = SOCIAL_KEYS
    .map((s) => ({ ...s, url: getSetting(s.key) ?? "" }))
    .filter((s) => s.url);

  return (
    <footer className="border-t border-white/10 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="StreamLink" style={{ height: 32, width: 96 }} className="opacity-70" />

          <p className="text-white/30 text-sm">
            &copy; {new Date().getFullYear()} StreamLink. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-white/40">
            <Link href="/creators" className="hover:text-white/70 transition-colors">Creators</Link>
            <Link href="/game-servers" className="hover:text-white/70 transition-colors">Game Servers</Link>
            <Link href="/team" className="hover:text-white/70 transition-colors">Our Team</Link>
            <Link href="/partners" className="hover:text-white/70 transition-colors">Partners</Link>
            <Link href="/sponsors" className="hover:text-white/70 transition-colors">Sponsors</Link>
            <Link href="/merch" className="hover:text-white/70 transition-colors">Merch</Link>
            <Link href="/about" className="hover:text-white/70 transition-colors">About Us</Link>
            <a
              href="https://paypal.me/TeamStreamLink"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-amber-400/50 hover:text-amber-300/80 transition-colors"
            >
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402C1 4.049 3.01 2 5.6 2c1.876 0 3.497 1.034 4.4 2.595C10.903 3.034 12.524 2 14.4 2 16.99 2 19 4.049 19 7.191c0 4.105-5.37 8.863-11 14.402z" />
              </svg>
              Support Us
            </a>
          </div>
        </div>

        {socialLinks.length > 0 && (
          <div className="mt-6 pt-6 border-t border-white/[0.06] flex justify-center">
            <FooterSocialIcons links={socialLinks} />
          </div>
        )}
      </div>
    </footer>
  );
}
