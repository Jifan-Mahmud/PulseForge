import React from "react";

export default function StudioLoader({
  label = "Loading studio",
  fullScreen = false,
  compact = false,
  className = "",
}) {
  if (compact) {
    return (
      <span
        className={`inline-block w-4 h-4 rounded-full border-[1.5px] border-current/25 border-t-current animate-spin ${className}`}
        role="status"
        aria-label={label}
      />
    );
  }

  return (
    <div
      className={`${
        fullScreen
          ? "min-h-screen w-full"
          : "w-full min-h-[220px] py-16"
      } flex flex-col items-center justify-center bg-[var(--bg-main)] text-[var(--text-main)] px-6 ${className}`}
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-5 w-full max-w-[240px]">
        {/* Editorial wordmark with quiet ember anchor dot */}
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          <span className="font-display text-3xl sm:text-4xl tracking-[0.08em] leading-none text-[var(--text-main)] pt-0.5">
            PulseForge
          </span>
        </div>

        {/* Sleek horizontal studio progress rule (single-axis kinetic sweep) */}
        <div className="relative w-full h-[2px] bg-[var(--border-strong)] overflow-hidden rounded-full">
          <div className="studio-loader-bar absolute inset-y-0 left-0 w-2/5 bg-[var(--accent)] rounded-full" />
        </div>

        {/* Restrained monospace status label */}
        <p className="font-mono text-[11px] text-[var(--text-muted)] tracking-[0.06em]">
          {label}
        </p>
      </div>
    </div>
  );
}
