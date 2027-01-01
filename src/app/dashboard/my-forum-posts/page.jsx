"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import StudioLoader from "@/components/StudioLoader";
import toast from "react-hot-toast";
import {
  MessageSquare,
  Trash2,
  Heart,
  Plus,
  ArrowUpRight,
} from "lucide-react";

export default function MyForumPostsPage() {
  const { user, BACKEND_URL } = useApp();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyPosts = () => {
    fetch(`${BACKEND_URL}/api/forum/trainer/my`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setPosts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    if (user) fetchMyPosts();
  }, [user]);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to permanently delete this forum article?")) {
      return;
    }

    try {
      const res = await fetch(`${BACKEND_URL}/api/forum/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p._id !== id));
        toast.success("Post removed successfully");
      } else {
        toast.error("Failed to delete post");
      }
    } catch {
      toast.error("Error deleting post");
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-main)] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
            Journal archive — {posts.length} articles
          </p>
          <h1 className="scene-display text-4xl sm:text-5xl text-[var(--text-main)] leading-none">
            My forum articles
          </h1>
        </div>

        <Link
          href="/dashboard/add-forum-post"
          className="btn-studio-primary h-10 px-4 text-xs inline-flex items-center gap-1.5 self-start sm:self-end"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          Create article
        </Link>
      </div>

      {loading ? (
        <StudioLoader label="Loading articles" />
      ) : posts.length === 0 ? (
        <div className="py-20 text-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-4">
          <MessageSquare className="w-8 h-8 text-[var(--text-muted)] mx-auto" strokeWidth={1.5} />
          <h3 className="text-base font-medium text-[var(--text-main)]">
            No articles published
          </h3>
          <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
            Share coaching notes, recovery protocols, and training breakdowns with members.
          </p>
          <Link
            href="/dashboard/add-forum-post"
            className="btn-studio-primary h-10 px-5 text-xs inline-flex items-center gap-1.5"
          >
            Write first post
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post, idx) => (
            <article
              key={post._id}
              className="group rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] hover:border-[var(--border-strong)] transition-colors flex flex-col overflow-hidden"
            >
              <div className="relative h-56 w-full overflow-hidden bg-[var(--bg-deep)]">
                <img
                  src={post.image || "/images/studio-plates.jpg"}
                  alt={post.title}
                  className="w-full h-full object-cover brightness-[0.82] contrast-[1.06] group-hover:brightness-95 transition-[filter] duration-500"
                />
                <div className="absolute inset-0 plate-fade pointer-events-none" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[#f2ede4]">
                  <span className="font-mono text-[11px] tabular-nums opacity-85">
                    {String(idx + 1).padStart(2, "0")} / {post.authorRole || "Coach"}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums opacity-85">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <h3 className="text-lg font-medium text-[var(--text-main)] leading-snug line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-3 leading-relaxed">
                    {post.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[var(--border-main)] flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    <Heart className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {post.likes?.length || 0} likes
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDelete(post._id)}
                      className="h-9 w-9 rounded-lg border border-[var(--border-main)] text-[var(--text-secondary)] hover:text-[var(--negative)] hover:border-[var(--negative)]/40 hover:bg-[var(--bg-elevated)] inline-flex items-center justify-center transition-colors"
                      title="Delete post"
                      aria-label="Delete post"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>

                    <Link
                      href={`/forum/${post._id}`}
                      className="btn-studio-secondary h-9 px-3.5 text-xs inline-flex items-center gap-1.5"
                    >
                      Read
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
