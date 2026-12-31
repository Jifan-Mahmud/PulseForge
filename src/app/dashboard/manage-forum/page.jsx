"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import toast from "react-hot-toast";
import { MessageSquare, Trash2, ExternalLink, Heart, Clock } from "lucide-react";

export default function ManageForumPage() {
  const { user, isAdmin, BACKEND_URL } = useApp();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = () => {
    fetch(`${BACKEND_URL}/api/forum/admin/all`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setPosts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    if (user && isAdmin) fetchPosts();
  }, [user, isAdmin]);

  const handleDelete = async (postId) => {
    if (!confirm("Are you sure you want to moderate and remove this post?")) return;

    try {
      const res = await fetch(`${BACKEND_URL}/api/forum/${postId}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (res.ok) {
        toast.success("Post removed successfully");
        setPosts((prev) => prev.filter((p) => p._id !== postId));
      } else {
        toast.error("Failed to delete post");
      }
    } catch (err) {
      toast.error("Error deleting post");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[var(--text-main)] flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-emerald-400" />
          Community Forum Moderation
        </h1>
        <p className="text-xs text-[var(--text-muted)] mt-1">
          Review all user and trainer discussions. Remove flagged, inaccurate, or inappropriate community content.
        </p>
      </div>

      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center">
            <div className="flex flex-col items-center gap-3 py-8" role="status" aria-label="Loading"><div className="relative w-36 h-[2px] bg-[var(--border-strong)] overflow-hidden rounded-full"><div className="studio-loader-bar absolute inset-y-0 left-0 w-2/5 bg-[var(--accent)] rounded-full" /></div><span className="font-mono text-[11px] text-[var(--text-muted)]">Loading</span></div>
          </div>
        ) : posts.length === 0 ? (
          <div className="p-16 text-center space-y-2">
            <MessageSquare className="w-12 h-12 text-[var(--text-muted)] mx-auto" />
            <h3 className="text-base font-bold text-[var(--text-main)]">No Posts to Moderate</h3>
            <p className="text-xs text-[var(--text-muted)]">All community posts are clean!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-elevated)] text-[var(--text-muted)] uppercase font-bold tracking-wider border-b border-[var(--border-main)]">
                <tr>
                  <th className="py-4 px-6">Article Title</th>
                  <th className="py-4 px-6">Author</th>
                  <th className="py-4 px-6">Role</th>
                  <th className="py-4 px-6">Engagements</th>
                  <th className="py-4 px-6 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-main)]">
                {posts.map((post) => (
                  <tr key={post._id} className="hover:bg-[var(--bg-elevated)] transition-colors">
                    <td className="py-4 px-6">
                      <span className="font-bold text-[var(--text-main)] block text-sm line-clamp-1">
                        {post.title}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-[var(--text-secondary)] font-medium">
                      {post.authorName}
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-main)]">
                        {post.authorRole || "Trainer"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-[var(--text-muted)]">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-rose-400">
                          <Heart className="w-3.5 h-3.5 fill-rose-500" />
                          {post.likes?.length || 0}
                        </span>
                        <span>{post.comments?.length || 0} Comments</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <Link
                        href={`/forum/${post._id}`}
                        target="_blank"
                        className="p-2 inline-flex rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-main)] border border-[var(--border-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors"
                        title="View Live Post"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => handleDelete(post._id)}
                        className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                        title="Delete Post"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
