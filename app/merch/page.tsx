import { redirect } from "next/navigation";
import Link from "next/link";
import { getSetting } from "@/lib/db";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Merch — StreamLink",
};

export default function MerchPage() {
  const merchUrl = getSetting("merch_url");

  if (merchUrl) {
    redirect(merchUrl);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-32 text-center">
      <div
        className="relative overflow-hidden rounded-2xl p-8 sm:p-12"
        style={{
          background: "linear-gradient(145deg, rgba(124,58,237,0.10) 0%, rgba(255,255,255,0.03) 100%)",
          border: "1px solid rgba(139,92,246,0.22)",
          boxShadow: "inset 0 1px 0 rgba(167,139,250,0.10)",
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(circle at 50% 0%, rgba(124,58,237,0.15) 0%, transparent 60%)" }}
        />
        <div className="relative">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 mx-auto"
            style={{
              background: "rgba(124,58,237,0.16)",
              border: "1px solid rgba(139,92,246,0.25)",
            }}
          >
            <svg className="w-8 h-8" style={{ color: "rgba(167,139,250,0.85)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-3">Merch Coming Soon</h1>
          <p className="mb-8" style={{ color: "rgba(255,255,255,0.40)" }}>
            Our store isn&apos;t set up yet — check back soon.
          </p>
          <Link href="/" className="btn-secondary">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
