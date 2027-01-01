"use client";

import React, { useState, useEffect } from "react";
import { Star, Check } from "lucide-react";
import { DepthSection } from "@/components/motion/ScrollCameraStage";
import { useApp } from "@/context/AppContext";

export default function FeaturedReviews() {
  const { BACKEND_URL } = useApp();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BACKEND_URL}/api/reviews/featured`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setReviews(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [BACKEND_URL]);

  if (!loading && reviews.length === 0) return null;

  return (
    <section className="py-24 lg:py-32 bg-[var(--bg-deep)] border-t border-[var(--border-main)]">
      <DepthSection className="max-w-[1440px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-[var(--border-main)]">
          <div className="space-y-3">
            <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
              06 — Member reports
            </p>
            <h2 className="scene-display text-5xl sm:text-7xl text-[var(--text-main)]">
              From the training floor
            </h2>
          </div>
          <p className="text-sm text-[var(--text-secondary)] max-w-md leading-relaxed">
            Direct notes submitted after booked sessions by athletes training with PulseForge coaches.
          </p>
        </div>

        {/* Hairline Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-b border-[var(--border-main)] divide-y md:divide-y-0 md:gap-px bg-[var(--border-main)]">
          {reviews.slice(0, 6).map((rev, idx) => (
            <article
              key={rev._id || idx}
              className="p-8 bg-[var(--bg-deep)] flex flex-col justify-between gap-8"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="flex items-center gap-0.5" aria-label={`${rev.rating || 5} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= (rev.rating || 5)
                            ? "text-[var(--accent)] fill-[var(--accent)]"
                            : "text-[var(--border-strong)]"
                        }`}
                        strokeWidth={1.5}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[var(--text-main)] leading-relaxed">
                  “{rev.comment}”
                </p>
              </div>

              <div className="pt-5 border-t border-[var(--border-main)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={
                      rev.userImage ||
                      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop"
                    }
                    alt={rev.userName || "Athlete"}
                    className="w-9 h-9 rounded-lg object-cover grayscale contrast-110 shrink-0"
                  />
                  <div className="min-w-0">
                    <h4 className="text-sm font-medium text-[var(--text-main)] truncate">
                      {rev.userName}
                    </h4>
                    <span className="text-xs text-[var(--text-muted)] block truncate">
                      {rev.className || "Conditioning session"}
                    </span>
                  </div>
                </div>

                {rev.verifiedBooking && (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--positive)] shrink-0">
                    <Check className="w-3 h-3" strokeWidth={2} />
                    Verified
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      </DepthSection>
    </section>
  );
}
