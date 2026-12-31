"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("PulseForge App Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
      <div className="w-full max-w-md p-8 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] text-center space-y-6">
        <AlertTriangle className="w-8 h-8 text-[var(--accent)] mx-auto" strokeWidth={1.5} />

        <div className="space-y-2">
          <p className="font-mono text-xs text-[var(--text-muted)]">System notice</p>
          <h1 className="scene-display text-5xl text-[var(--text-main)]">
            Something went wrong
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            An unexpected error interrupted this page. Try reloading the view or return home.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="btn-studio-primary flex-1 h-10 px-4 text-sm inline-flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
            Try again
          </button>
          <Link
            href="/"
            className="btn-studio-secondary flex-1 h-10 px-4 text-sm inline-flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" strokeWidth={1.5} />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
