"use client";

import React, { useState, useEffect } from "react";
import { Star, Check, ArrowRight } from "lucide-react";
import { useApp } from "@/context/AppContext";
import StudioLoader from "@/components/StudioLoader";
import toast from "react-hot-toast";

export default function ClassReviews({ classId }) {
  const { user, BACKEND_URL, apiFetch } = useApp();
  const [reviewsData, setReviewsData] = useState({
    reviews: [],
    averageRating: 5.0,
    totalReviews: 0,
    counts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = async () => {
    if (!classId) return;
    try {
      const res = await fetch(`${BACKEND_URL}/api/reviews/class/${classId}`);
      if (res.ok) {
        const data = await res.json();
        setReviewsData(data);
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [classId, BACKEND_URL]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to write a review");
      return;
    }
    if (!comment.trim()) {
      toast.error("Please share a few words about your session");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId,
          rating,
          comment: comment.trim(),
        }),
      });

      if (res.ok) {
        toast.success("Your review has been published");
        setComment("");
        setRating(5);
        fetchReviews();
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data.message || "Failed to submit review");
      }
    } catch {
      toast.error("Something went wrong submitting your review");
    } finally {
      setSubmitting(false);
    }
  };

  const { reviews, averageRating, totalReviews, counts } = reviewsData;

  return (
    <div className="space-y-10 pt-2">
      {/* Header */}
      <div className="space-y-2">
        <p className="font-mono text-xs text-[var(--text-muted)]">
          04 — Member reports
        </p>
        <h2 className="scene-display text-4xl sm:text-5xl text-[var(--text-main)]">
          Reviews &amp; ratings
        </h2>
      </div>

      {/* Editorial Hairline Score Ledger */}
      <div className="grid grid-cols-1 sm:grid-cols-12 border-t border-b border-[var(--border-main)] py-8 gap-8 items-center">
        <div className="sm:col-span-4 space-y-2">
          <p className="scene-display text-7xl leading-none text-[var(--text-main)] tabular-nums">
            {Number(averageRating || 0).toFixed(1)}
          </p>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 ${
                  star <= Math.round(averageRating || 0)
                    ? "text-[var(--accent)] fill-[var(--accent)]"
                    : "text-[var(--border-strong)]"
                }`}
                strokeWidth={1.5}
              />
            ))}
          </div>
          <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
            {totalReviews} verified {totalReviews === 1 ? "report" : "reports"}
          </p>
        </div>

        <div className="sm:col-span-8 space-y-2.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = counts?.[star] || 0;
            const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-3 text-xs">
                <span className="w-8 font-mono text-[var(--text-secondary)] tabular-nums">
                  {star}★
                </span>
                <div className="flex-1 h-[2px] bg-[var(--border-main)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-10 text-right font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Write a Review Form */}
      <form
        onSubmit={handleSubmitReview}
        className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-main)] p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-main)] pb-4">
          <h3 className="text-sm font-medium text-[var(--text-main)]">
            Submit session feedback
          </h3>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-0.5 transition-colors"
                aria-label={`Rate ${star} out of 5`}
              >
                <Star
                  className={`w-4 h-4 ${
                    star <= (hoverRating || rating)
                      ? "text-[var(--accent)] fill-[var(--accent)]"
                      : "text-[var(--border-strong)]"
                  }`}
                  strokeWidth={1.5}
                />
              </button>
            ))}
            <span className="ml-2 font-mono text-xs text-[var(--text-muted)] tabular-nums">
              {rating}/5
            </span>
          </div>
        </div>

        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Notes on intensity, coaching cues, and session pacing..."
          className="w-full px-4 py-3 rounded-lg bg-[var(--bg-input)] border border-[var(--border-main)] text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors resize-none"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="btn-studio-primary h-10 px-5 text-xs inline-flex items-center gap-2 disabled:opacity-50"
          >
            {submitting ? (
              <StudioLoader compact label="Publishing review" />
            ) : (
              <>
                Publish review
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Review Ledger List */}
      <div className="space-y-4">
        {loading ? (
          <StudioLoader className="min-h-[140px] py-8" label="Loading reports" />
        ) : reviews.length === 0 ? (
          <p className="text-xs font-mono text-[var(--text-muted)] border-t border-[var(--border-main)] pt-6">
            No member reports submitted yet. Be the first to log session feedback.
          </p>
        ) : (
          <div className="border-t border-[var(--border-main)] divide-y divide-[var(--border-main)]">
            {reviews.map((r, idx) => (
              <article key={r._id || idx} className="py-6 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        r.userImage ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          r.userName || "Member"
                        )}&background=1b1b1e&color=f2ede4`
                      }
                      alt={r.userName}
                      className="w-9 h-9 rounded-lg object-cover border border-[var(--border-main)]"
                    />
                    <div>
                      <p className="text-sm font-medium text-[var(--text-main)] leading-tight">
                        {r.userName}
                      </p>
                      <p className="font-mono text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                        {new Date(r.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0 pt-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= r.rating
                            ? "text-[var(--accent)] fill-[var(--accent)]"
                            : "text-[var(--border-strong)]"
                        }`}
                        strokeWidth={1.5}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                  {r.comment}
                </p>

                {r.verifiedBooking && (
                  <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--positive)]">
                    <Check className="w-3 h-3" strokeWidth={2} />
                    Verified enrollment
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
