"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { DepthSection } from "@/components/motion/ScrollCameraStage";
import { useApp } from "@/context/AppContext";
import {
  MessageSquare,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Plus,
} from "lucide-react";

export default function CommunityForumPage() {
  const { isTrainer, isAdmin, BACKEND_URL } = useApp();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/forum?page=${page}&limit=4`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
        setTotalPages(data.totalPages || 1);
        setTotalPosts(data.total || 0);
      }
    } catch (err) {
      console.error("Forum fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [BACKEND_URL, page]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
      <Navbar />

      <main className="flex-1">
        {/* Editorial Header */}
        <section className="border-b border-[var(--border-main)] py-16 lg:py-24 bg-[var(--bg-deep)]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="space-y-3">
                <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  Journal — {totalPosts} articles
                </p>
                <h1 className="scene-display text-6xl sm:text-8xl text-[var(--text-main)]">
                  Community forum
                </h1>
              </div>

              {(isTrainer || isAdmin) ? (
                <Link
                  href="/dashboard/add-forum-post"
                  className="btn-studio-primary h-10 px-4 text-sm inline-flex items-center gap-2 self-start md:self-end"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.5} />
                  New post
                </Link>
              ) : (
                <p className="text-sm text-[var(--text-secondary)] max-w-md leading-relaxed">
                  Training notes, nutrition breakdowns, and recovery guides published by PulseForge coaches.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Feed */}
        <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-12 lg:py-16">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-96 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)]"
                />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-24 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-2">
              <MessageSquare className="w-8 h-8 text-[var(--text-muted)] mx-auto" strokeWidth={1.5} />
              <h3 className="text-base font-medium text-[var(--text-main)]">No articles posted yet</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Coaches will share training notes and recovery protocols here.
              </p>
            </div>
          ) : (
            <DepthSection className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {posts.map((post, idx) => (
                <article
                  key={post._id}
                  className="group rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] hover:border-[var(--border-strong)] transition-colors flex flex-col overflow-hidden"
                >
                  <div className="relative h-64 w-full overflow-hidden bg-[var(--bg-deep)]">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover brightness-[0.82] contrast-[1.06] group-hover:brightness-95 transition-[filter] duration-500"
                    />
                    <div className="absolute inset-0 plate-fade pointer-events-none" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[#f2ede4]">
                      <span className="font-mono text-[11px] tabular-nums opacity-85">
                        {String((page - 1) * 4 + idx + 1).padStart(2, "0")} — {post.authorRole || "Coach"}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums opacity-85">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={
                            post.authorImage ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              post.authorName || "Coach"
                            )}&background=1b1b1e&color=f2ede4`
                          }
                          alt={post.authorName}
                          className="w-6 h-6 rounded-md object-cover grayscale"
                        />
                        <span className="text-xs text-[var(--text-secondary)]">
                          {post.authorName}
                        </span>
                      </div>

                      <h2 className="text-xl font-medium text-[var(--text-main)] leading-snug line-clamp-2">
                        {post.title}
                      </h2>

                      <p className="text-sm text-[var(--text-secondary)] line-clamp-3 leading-relaxed">
                        {post.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[var(--border-main)] flex items-center justify-between">
                      <div className="flex items-center gap-4 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Heart className="w-3.5 h-3.5" strokeWidth={1.5} />
                          {post.likes?.length || 0}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.5} />
                          {post.comments?.length || 0}
                        </span>
                      </div>

                      <Link
                        href={`/forum/${post._id}`}
                        className="text-xs font-medium text-[var(--text-main)] hover:text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
                      >
                        Read article
                        <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </DepthSection>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pt-10 flex items-center justify-center gap-2">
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
