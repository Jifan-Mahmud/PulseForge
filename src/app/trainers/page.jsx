"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { DepthSection } from "@/components/motion/ScrollCameraStage";
import { useApp } from "@/context/AppContext";
import {
  MessageSquare,
  Search,
  Dumbbell,
  FolderKanban,
  Star,
  Users,
  X,
} from "lucide-react";

export default function TrainersPage() {
  const { user, BACKEND_URL } = useApp();
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("all");

  useEffect(() => {
    fetch(`${BACKEND_URL}/api/users/trainers`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setTrainers(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load trainers:", err);
        setLoading(false);
      });
  }, [BACKEND_URL]);

  const specialties = [
    "all",
    ...new Set(
      trainers
        .map((t) => t.specialty)
        .filter(Boolean)
        .flatMap((s) => s.split("&").map((x) => x.trim()))
    ),
  ].slice(0, 6);

  const filteredTrainers = trainers.filter((t) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      t.name?.toLowerCase().includes(q) ||
      t.specialty?.toLowerCase().includes(q) ||
      t.email?.toLowerCase().includes(q);

    const matchesSpecialty =
      selectedSpecialty === "all" ||
      t.specialty?.toLowerCase().includes(selectedSpecialty.toLowerCase());

    return matchesSearch && matchesSpecialty;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
      <Navbar />

      <main className="flex-1">
        {/* Editorial Header */}
        <section className="border-b border-[var(--border-main)] py-16 lg:py-24 bg-[var(--bg-deep)]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="space-y-3">
                <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  Roster — {trainers.length} certified coaches
                </p>
                <h1 className="scene-display text-6xl sm:text-8xl text-[var(--text-main)]">
                  Coaching staff
                </h1>
              </div>
              <p className="text-sm text-[var(--text-secondary)] max-w-md leading-relaxed">
                Message any verified coach directly for programming advice, form feedback, or live conditioning sessions.
              </p>
            </div>
          </div>
        </section>

        <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-12 lg:py-16 space-y-10">
          {/* Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-[var(--border-main)]">
            <div className="relative w-full lg:w-[380px]">
              <Search
                className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                strokeWidth={1.5}
              />
              <input
                type="text"
                placeholder="Search coach or specialty"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-10 pl-10 pr-9 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-main)] text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              )}
            </div>

            {specialties.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {specialties.map((spec) => (
                  <button
                    key={spec}
                    onClick={() => setSelectedSpecialty(spec)}
                    className={`h-9 px-3.5 rounded-lg text-xs font-medium transition-colors border ${
                      selectedSpecialty === spec
                        ? "bg-[var(--text-main)] text-[var(--bg-main)] border-transparent"
                        : "border-[var(--border-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
                    }`}
                  >
                    {spec === "all" ? "All specialties" : spec}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-80 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)]"
                />
              ))}
            </div>
          ) : filteredTrainers.length === 0 ? (
            <div className="text-center py-24 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-4">
              <Users className="w-8 h-8 text-[var(--text-muted)] mx-auto" strokeWidth={1.5} />
              <h3 className="text-base font-medium text-[var(--text-main)]">No coaches found</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                No coaches match “{search}”.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setSelectedSpecialty("all");
                }}
                className="btn-studio-secondary h-9 px-4 text-xs"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <DepthSection className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTrainers.map((coach, idx) => (
                <article
                  key={coach._id || coach.email}
                  className="group rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] hover:border-[var(--border-strong)] p-6 flex flex-col justify-between gap-6 transition-colors"
                >
                  <div className="space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <img
                        src={coach.image}
                        alt={coach.name}
                        className="w-20 h-20 rounded-xl object-cover grayscale contrast-110 group-hover:grayscale-0 transition-[filter] duration-500"
                      />
                      <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-medium text-[var(--text-main)]">
                          {coach.name}
                        </h3>
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[var(--positive)] shrink-0"
                          title="Verified coach"
                        />
                      </div>
                      <p className="text-xs text-[var(--accent)] font-medium">
                        {coach.specialty || "Conditioning and strength coach"}
                      </p>
                      <p className="font-mono text-[11px] text-[var(--text-muted)] truncate">
                        {coach.email}
                      </p>
                    </div>

                    <div className="flex items-center gap-5 text-xs text-[var(--text-secondary)] pt-1 font-mono tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <FolderKanban className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.5} />
                        {coach.classesCount || 0} classes
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 text-[var(--accent)] fill-[var(--accent)]" strokeWidth={1.5} />
                        5.0
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-main)] flex items-center gap-2">
                    <Link
                      href={
                        user
                          ? `/dashboard/chat?email=${encodeURIComponent(coach.email)}&name=${encodeURIComponent(coach.name)}`
                          : `/login?redirect=${encodeURIComponent(`/dashboard/chat?email=${coach.email}&name=${coach.name}`)}`
                      }
                      className="btn-studio-primary flex-1 h-9 px-3.5 text-xs inline-flex items-center justify-center gap-2"
                    >
                      <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.5} />
                      Message coach
                    </Link>

                    <Link
                      href={`/classes?search=${encodeURIComponent(coach.name)}`}
                      className="btn-studio-secondary h-9 w-9 inline-flex items-center justify-center shrink-0"
                      title="View classes by this coach"
                      aria-label="View classes by this coach"
                    >
                      <Dumbbell className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                  </div>
                </article>
              ))}
            </DepthSection>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
