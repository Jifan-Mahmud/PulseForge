"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import StudioLoader from "@/components/StudioLoader";
import ClassCard from "@/components/ClassCard";
import toast from "react-hot-toast";
import { Heart, ArrowRight } from "lucide-react";

export default function FavoritesPage() {
  const { user, BACKEND_URL } = useApp();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = () => {
    fetch(`${BACKEND_URL}/api/favorites/my`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setFavorites(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    if (user) fetchFavorites();
  }, [user]);

  const handleRemoveFavorite = async (classId) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/favorites/${classId}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (res.ok) {
        setFavorites((prev) =>
          prev.filter((f) => f.classId !== classId && f._id !== classId)
        );
        toast.success("Removed from favorites");
      } else {
        toast.error("Failed to remove favorite");
      }
    } catch {
      toast.error("Error removing favorite");
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-main)] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
            Saved tracks — {favorites.length} total
          </p>
          <h1 className="scene-display text-4xl sm:text-5xl text-[var(--text-main)] leading-none">
            Favorite classes
          </h1>
        </div>
        <Link
          href="/classes"
          className="btn-studio-secondary h-9 px-4 text-xs inline-flex items-center gap-1.5 self-start sm:self-end"
        >
          Browse catalog
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
        </Link>
      </div>

      {loading ? (
        <StudioLoader label="Loading favorites" />
      ) : favorites.length === 0 ? (
        <div className="py-20 text-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-4">
          <Heart className="w-8 h-8 text-[var(--text-muted)] mx-auto" strokeWidth={1.5} />
          <h3 className="text-base font-medium text-[var(--text-main)]">
            No favorite classes saved
          </h3>
          <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
            Bookmark any session from the class page to keep it ready here for quick checkout.
          </p>
          <Link
            href="/classes"
            className="btn-studio-primary h-10 px-5 text-xs inline-flex items-center gap-1.5"
          >
            Browse classes
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((fav, idx) => (
            <ClassCard
              key={fav._id}
              item={fav}
              index={idx}
              onRemove={() => handleRemoveFavorite(fav.classId)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
