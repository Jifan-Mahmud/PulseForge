"use client";

import React from "react";
import Link from "next/link";
import { Clock, Activity, MessageSquare, ArrowUpRight, Trash2 } from "lucide-react";

/**
 * Unified PulseForge studio class card.
 * Matches the low-key editorial aesthetic across Dark and Light Mode:
 * - edge-to-edge photographic plate with subtle bottom fade
 * - monospace index / category & booking count overlay
 * - coach thumbnail + name, duration & difficulty metadata
 * - hairline footer with price, direct chat / remove action, and Details link
 */
export default function ClassCard({
  item,
  index = 0,
  onRemove = null,
}) {
  const id = item.classId || item._id;
  const title = item.name || item.className || "Training Session";
  const category = item.category || "Training";
  const trainerName = item.trainerName || "Trainer";
  const trainerEmail = item.trainerEmail || "";
  const trainerImage =
    item.trainerImage ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      trainerName
    )}&background=1b1b1e&color=f2ede4`;
  const duration = item.duration || "60 mins";
  const difficulty = item.difficulty || "All levels";
  const bookingCount =
    typeof item.bookingCount === "number" ? item.bookingCount : null;
  const price = item.price ?? 0;

  return (
    <article className="group rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] hover:border-[var(--border-strong)] transition-colors flex flex-col overflow-hidden">
      {/* Top photographic plate */}
      <div className="relative h-60 w-full overflow-hidden bg-[var(--bg-deep)]">
        <img
          src={item.image || "/images/studio-plates.jpg"}
          alt={title}
          className="w-full h-full object-cover brightness-[0.82] contrast-[1.08] group-hover:brightness-95 transition-[filter] duration-500"
        />
        <div className="absolute inset-0 plate-fade pointer-events-none" />
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[#f2ede4]">
          <span className="font-mono text-[11px] tabular-nums opacity-85">
            {String(index + 1).padStart(2, "0")} / {category}
          </span>
          {bookingCount !== null ? (
            <span className="font-mono text-[11px] tabular-nums opacity-85">
              {bookingCount} booked
            </span>
          ) : item.schedule ? (
            <span className="font-mono text-[11px] opacity-85 truncate max-w-[140px]">
              {item.schedule}
            </span>
          ) : null}
        </div>
      </div>

      {/* Card body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-3">
          <h3 className="text-lg font-medium text-[var(--text-main)] line-clamp-1">
            {title}
          </h3>

          <div className="flex items-center gap-2.5">
            <img
              src={trainerImage}
              alt={trainerName}
              className="w-6 h-6 rounded-md object-cover grayscale"
            />
            <span className="text-xs text-[var(--text-secondary)] truncate">
              Coach {trainerName}
            </span>
          </div>

          <div className="flex items-center gap-5 text-xs text-[var(--text-muted)] pt-1">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              {duration}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              {difficulty}
            </span>
          </div>
        </div>

        {/* Hairline footer */}
        <div className="pt-4 border-t border-[var(--border-main)] flex items-center justify-between gap-3">
          <span className="font-mono text-lg font-medium text-[var(--text-main)] tabular-nums">
            ${price}
          </span>

          <div className="flex items-center gap-2">
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                className="h-9 w-9 rounded-lg border border-[var(--border-main)] text-[var(--text-secondary)] hover:text-[var(--negative)] hover:border-[var(--negative)]/40 hover:bg-[var(--bg-elevated)] inline-flex items-center justify-center transition-colors"
                title="Remove from favorites"
                aria-label="Remove from favorites"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
              </button>
            )}

            {trainerEmail && (
              <Link
                href={`/dashboard/chat?email=${encodeURIComponent(
                  trainerEmail
                )}&name=${encodeURIComponent(trainerName)}`}
                className="h-9 w-9 rounded-lg border border-[var(--border-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] inline-flex items-center justify-center transition-colors"
                title={`Message Coach ${trainerName}`}
                aria-label={`Message Coach ${trainerName}`}
              >
                <MessageSquare className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            )}

            <Link
              href={`/classes/${id}`}
              className="btn-studio-secondary h-9 px-3.5 text-xs inline-flex items-center gap-1.5"
            >
              Details
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
