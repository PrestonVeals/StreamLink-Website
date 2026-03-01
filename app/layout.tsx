import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "StreamLink — Discover Creators, Join the Community",
  description: "Discover your next favorite creator on StreamLink. Explore live streams, schedules, and a growing community of content creators across every platform.",
  keywords: ["stream team", "gaming", "streamers", "creators", "twitch", "kick", "youtube", "growth", "casual", "multi-game"],
  icons: { icon: "/favicon.webp" },
  openGraph: {
    images: ["/social-preview.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col" style={{ background: "linear-gradient(160deg, #060610 0%, #0d0420 35%, #080818 65%, #060612 100%)" }}>
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
