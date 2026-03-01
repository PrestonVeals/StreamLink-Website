import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="text-center max-w-lg">
        {/* Glow blob */}
        <div
          className="absolute pointer-events-none w-96 h-96 -translate-x-1/2 -translate-y-1/2 opacity-20 blur-3xl"
          style={{
            background: "radial-gradient(circle, rgba(124,58,237,0.8) 0%, transparent 70%)",
            left: "50%",
            top: "40%",
          }}
        />

        {/* 404 number */}
        <div
          className="text-[8rem] sm:text-[10rem] font-black leading-none select-none"
          style={{
            background: "linear-gradient(135deg, #ffffff 0%, #c4b5fd 50%, #7c3aed 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            opacity: 0.9,
          }}
        >
          404
        </div>

        {/* Heading */}
        <h1 className="text-2xl sm:text-3xl font-bold text-white mt-2 mb-3">
          Page Not Found
        </h1>
        <p className="text-white/40 text-sm sm:text-base leading-relaxed mb-10">
          Looks like this page went offline. Maybe it&apos;s still loading — or maybe it never existed.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
          <Link href="/streamers" className="btn-secondary">
            View Streamers
          </Link>
        </div>
      </div>
    </div>
  );
}
