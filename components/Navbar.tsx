"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: "/", label: "Home" },
    { href: "/creators", label: "Creators" },
    { href: "/game-servers", label: "Game Servers" },
    { href: "/schedule", label: "Schedule" },
    { href: "/team", label: "Our Team" },
    { href: "/partners", label: "Partners" },
    { href: "/sponsors", label: "Sponsors" },
    { href: "/merch", label: "Merch" },
    { href: "/about", label: "About Us" },
  ];

  return (
    <nav
      className="sticky top-0 z-50 border-b"
      style={{
        background: "rgba(8,8,18,0.85)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderColor: "rgba(255,255,255,0.08)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between" style={{ height: 79 }}>
          {/* Logo */}
          <Link href="/" className="flex items-center group flex-shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.svg"
              alt="StreamLink"
              style={{ height: 56, width: 168 }}
              className="transition-opacity duration-200 group-hover:opacity-90"
            />
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                  style={
                    active
                      ? {
                          background: "rgba(139,92,246,0.18)",
                          color: "rgba(196,181,253,1)",
                          boxShadow: "inset 0 1px 0 rgba(167,139,250,0.15), 0 0 0 1px rgba(139,92,246,0.25)",
                        }
                      : { color: "rgba(255,255,255,0.50)" }
                  }
                  onMouseEnter={(e) => {
                    if (!active) {
                      e.currentTarget.style.color = "rgba(255,255,255,0.90)";
                      e.currentTarget.style.background = "rgba(255,255,255,0.07)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      e.currentTarget.style.color = "rgba(255,255,255,0.50)";
                      e.currentTarget.style.background = "transparent";
                    }
                  }}
                >
                  {link.label}
                  {active && (
                    <span
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-px rounded-full"
                      style={{ background: "rgba(167,139,250,0.7)" }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Hamburger button — mobile only */}
          <button
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg transition-colors"
            style={{ color: "rgba(255,255,255,0.65)" }}
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          className="md:hidden border-t"
          style={{ borderColor: "rgba(255,255,255,0.08)", background: "rgba(8,8,18,0.97)" }}
        >
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150"
                  style={
                    active
                      ? {
                          background: "rgba(139,92,246,0.18)",
                          color: "rgba(196,181,253,1)",
                          boxShadow: "inset 0 1px 0 rgba(167,139,250,0.12)",
                        }
                      : { color: "rgba(255,255,255,0.55)" }
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
