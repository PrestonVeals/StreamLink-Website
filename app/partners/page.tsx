import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getAllPartners } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Partners — StreamLink",
  description: "Meet the partners who help make StreamLink possible.",
};

export default function PartnersPage() {
  const partners = getAllPartners();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">

      {/* Header */}
      <div className="text-center mb-12 sm:mb-20 relative">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(124,58,237,0.13) 0%, transparent 70%)" }} />
        <div className="relative">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase mb-5" style={{ color: "rgba(167,139,250,0.65)" }}>StreamLink</p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight tracking-tight mb-6" style={{ background: "linear-gradient(160deg, #ffffff 0%, #e9d5ff 45%, #a78bfa 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            Our Partners
          </h1>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: "rgba(255,255,255,0.45)" }}>
            We work alongside organisations and creators who share our passion for the streaming community.
          </p>
        </div>
      </div>

      {partners.length > 0 ? (
        <div className="grid sm:grid-cols-2 gap-5 mb-20">
          {partners.map((partner) => {
            const initials = partner.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
            return (
              <div key={partner.id} className="group relative overflow-hidden rounded-2xl p-8 flex flex-col gap-5 transition-all duration-300 hover:-translate-y-1" style={{ background: "linear-gradient(145deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)", border: "1px solid rgba(255,255,255,0.09)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07)", minHeight: "280px" }}>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{ background: "radial-gradient(circle at 50% 0%, rgba(124,58,237,0.10) 0%, transparent 70%)" }} />
                <div className="relative flex items-center gap-4">
                  {partner.logo_url ? (
                    <div className="relative w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0" style={{ boxShadow: "0 0 0 1px rgba(255,255,255,0.10)" }}>
                      <Image src={partner.logo_url} alt={partner.name} fill className="object-contain" sizes="80px" />
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-2xl flex-shrink-0 flex items-center justify-center text-white font-bold text-2xl" style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)", boxShadow: "0 0 0 1px rgba(124,58,237,0.3)" }}>
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-white font-semibold truncate">{partner.name}</h3>
                    {partner.website_url && (
                      <a href={partner.website_url} target="_blank" rel="noopener noreferrer" className="text-xs truncate transition-colors" style={{ color: "rgba(167,139,250,0.7)" }}>
                        {new URL(partner.website_url).hostname}
                      </a>
                    )}
                  </div>
                </div>
                {partner.description && (
                  <p className="relative text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>{partner.description}</p>
                )}
                {partner.website_url && (
                  <a href={partner.website_url} target="_blank" rel="noopener noreferrer" className="relative btn-secondary text-xs px-4 py-2 w-fit mt-auto">
                    Visit Website ↗
                  </a>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl p-10 sm:p-20 text-center mb-12 sm:mb-20" style={{ background: "linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <p className="text-lg font-semibold text-white mb-2">Partners Coming Soon</p>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>We&apos;re building our partner network — check back soon.</p>
        </div>
      )}

      {/* CTA */}
      <div className="relative overflow-hidden rounded-2xl p-8 sm:p-12 text-center" style={{ background: "linear-gradient(145deg, rgba(124,58,237,0.12) 0%, rgba(91,33,182,0.06) 100%)", border: "1px solid rgba(139,92,246,0.22)", boxShadow: "inset 0 1px 0 rgba(167,139,250,0.10)" }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(circle at 50% 0%, rgba(124,58,237,0.14) 0%, transparent 60%)" }} />
        <div className="relative">
          <h2 className="text-2xl font-bold text-white mb-3">Interested in partnering?</h2>
          <p className="mb-8" style={{ color: "rgba(255,255,255,0.40)" }}>We&apos;re always looking to grow our network with like-minded organisations and creators.</p>
          <Link href="mailto:contact@team-streamlink.org" className="btn-primary">Get in Touch</Link>
        </div>
      </div>

    </div>
  );
}
