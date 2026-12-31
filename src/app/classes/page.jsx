"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useApp } from "@/context/AppContext";
import {
  Search,
  Clock,
  Activity,
  ChevronLeft,
  ChevronRight,
  X,
  MessageSquare,
  ArrowUpRight,
} from "lucide-react";

const CATEGORIES = [
  "all",
  "HIIT",
  "Yoga",
  "Strength",
  "Cardio",
  "Pilates",
  "CrossFit",
];

export default function AllClassesPage() {
  const { BACKEND_URL } = useApp();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalClasses, setTotalClasses] = useState(0);

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const categoryParam =
        selectedCategory === "all" ? "" : `&category=${selectedCategory}`;
      const searchParam = search ? `&search=${encodeURIComponent(search)}` : "";
      const url = `${BACKEND_URL}/api/classes?page=${page}&limit=6${searchParam}${categoryParam}`;

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setClasses(data.classes || []);
        setTotalPages(data.totalPages || 1);
        setTotalClasses(data.total || 0);
      }
    } catch (err) {
      console.error("Classes load error:", err);
    } finally {
      setLoading(false);
    }
  }, [BACKEND_URL, page, search, selectedCategory]);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchClasses();
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setPage(1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
      <Navbar />

      <main className="flex-1">
        {/* Low-key Editorial Header */}
        <section className="border-b border-[var(--border-main)] py-16 lg:py-24 bg-[var(--bg-deep)]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="space-y-3">
                <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  Catalog — {totalClasses} approved sessions
                </p>
                <h1 className="scene-display text-6xl sm:text-8xl text-[var(--text-main)]">
                  All classes
                </h1>
              </div>
              <p className="text-sm text-[var(--text-secondary)] max-w-md leading-relaxed">
                Coached training sessions across strength, conditioning, mobility, and endurance. Filter by discipline or search by class and coach name.
              </p>
            </div>
          </div>
        </section>

        {/* Controls & Grid */}
        <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-12 lg:py-16 space-y-10">
          {/* Search & Filter Row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-[var(--border-main)]">
            <form
              onSubmit={handleSearchSubmit}
              className="relative w-full lg:w-[400px] flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  placeholder="Search class, coach, or topic"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full h-10 pl-10 pr-9 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-main)] text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setPage(1);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                )}
              </div>
              <button type="submit" className="btn-studio-primary h-10 px-4 text-sm shrink-0">
                Search
              </button>
            </form>

            {/* Category underline filters */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => handleCategoryChange(cat)}
                    className={`h-9 px-3.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors border ${
                      active
                        ? "bg-[var(--text-main)] text-[var(--bg-main)] border-transparent"
                        : "bg-transparent border-[var(--border-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
                    }`}
                  >
                    {cat === "all" ? "All programs" : cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-[420px] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)]"
                />
              ))}
            </div>
          ) : classes.length === 0 ? (
            <div className="text-center py-24 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-4">
              <Activity className="w-8 h-8 text-[var(--text-muted)] mx-auto" strokeWidth={1.5} />
              <h3 className="text-base font-medium text-[var(--text-main)]">
                No classes match that search
              </h3>
              <p className="text-sm text-[var(--text-secondary)] max-w-sm mx-auto">
                Try a different keyword or reset the discipline filter to view all sessions.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("all");
                  setPage(1);
                }}
                className="btn-studio-secondary h-9 px-4 text-xs"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {classes.map((item, idx) => (
                <article
                  key={item._id}
                  className="group rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] hover:border-[var(--border-strong)] transition-colors flex flex-col overflow-hidden"
                >
                  <div className="relative h-60 w-full overflow-hidden bg-[var(--bg-deep)]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover brightness-[0.82] contrast-[1.08] group-hover:brightness-95 transition-[filter,transform] duration-500"
                    />
                    <div className="absolute inset-0 plate-fade pointer-events-none" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[#f2ede4]">
                      <span className="font-mono text-[11px] tabular-nums opacity-85">
                        {String((page - 1) * 6 + idx + 1).padStart(2, "0")} / {item.category}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums opacity-85">
                        {item.bookingCount || 0} booked
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <h3 className="text-lg font-medium text-[var(--text-main)] line-clamp-1">
                        {item.name}
                      </h3>

                      <div className="flex items-center gap-2.5">
                        <img
                          src={
                            item.trainerImage ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              item.trainerName || "Trainer"
                            )}&background=1b1b1e&color=f2ede4`
                          }
                          alt={item.trainerName}
                          className="w-6 h-6 rounded-md object-cover grayscale"
                        />
                        <span className="text-xs text-[var(--text-secondary)]">
                          Coach {item.trainerName}
                        </span>
                      </div>

                      <div className="flex items-center gap-5 text-xs text-[var(--text-muted)] pt-1">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                          {item.duration || "60 mins"}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5" strokeWidth={1.5} />
                          {item.difficulty || "All levels"}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[var(--border-main)] flex items-center justify-between gap-3">
                      <span className="font-mono text-lg font-medium text-[var(--text-main)] tabular-nums">
                        ${item.price}
                      </span>

                      <div className="flex items-center gap-2">
                        {item.trainerEmail && (
                          <Link
                            href={`/dashboard/chat?email=${encodeURIComponent(
                              item.trainerEmail
                            )}&name=${encodeURIComponent(item.trainerName || "Coach")}`}
                            className="h-9 w-9 rounded-lg border border-[var(--border-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] inline-flex items-center justify-center transition-colors"
                            title={`Message Coach ${item.trainerName || "Coach"}`}
                            aria-label={`Message Coach ${item.trainerName || "Coach"}`}
                          >
                            <MessageSquare className="w-4 h-4" strokeWidth={1.5} />
                          </Link>
                        )}
                        <Link
                          href={`/classes/${item._id}`}
                          className="btn-studio-secondary h-9 px-3.5 text-xs inline-flex items-center gap-1.5"
                        >
                          Details
                          <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pt-6 flex items-center justify-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-9 w-9 rounded-lg border border-[var(--border-main)] text-[var(--text-secondary)] disabled:opacity-35 hover:bg-[var(--bg-elevated)] inline-flex items-center justify-center transition-colors"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  onClick={() => setPage(num)}
                  className={`h-9 w-9 rounded-lg font-mono text-xs tabular-nums transition-colors border ${
                    page === num
                      ? "bg-[var(--text-main)] text-[var(--bg-main)] border-transparent"
                      : "border-[var(--border-main)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                  }`}
                >
                  {num}
                </button>
              ))}

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="h-9 w-9 rounded-lg border border-[var(--border-main)] text-[var(--text-secondary)] disabled:opacity-35 hover:bg-[var(--bg-elevated)] inline-flex items-center justify-center transition-colors"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
