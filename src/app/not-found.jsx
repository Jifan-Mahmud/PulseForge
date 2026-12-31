import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-24 px-6 relative overflow-hidden">
        <p
          className="scene-display text-[clamp(9rem,30vw,24rem)] text-[var(--text-main)]/[0.04] absolute select-none pointer-events-none leading-none"
          aria-hidden="true"
        >
          404
        </p>

        <div className="relative z-10 max-w-md w-full text-center space-y-5">
          <p className="font-mono text-xs text-[var(--accent)] tabular-nums">Error 404</p>
          <h1 className="scene-display text-6xl sm:text-7xl text-[var(--text-main)]">
            Page not found
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            The class, article, or route you requested has moved or does not exist.
          </p>

          <div className="pt-2">
            <Link
              href="/"
              className="btn-studio-primary h-11 px-5 text-sm inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              Back to home
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
