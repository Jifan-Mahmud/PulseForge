"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useApp } from "@/context/AppContext";
import {
  MessageSquare,
  Search,
  Sparkles,
  ShieldCheck,
  Dumbbell,
  FolderKanban,
  ArrowRight,
  Flame,
  Star,
  Users,
} from "lucide-react";

export default function TrainersPage() {
  const { user, BACKEND_URL, apiFetch } = useApp();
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

  // Extract unique specialties for filtering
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
    <div className="min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#07090e] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-12">
        {/* Header Hero Section */}
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20 text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Verified Coaching Roster
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Connect with Our{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-orange-500 to-amber-400">
              Master Trainers
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Every coach at PulseForge is fully accredited and field-tested. Chat directly with your instructor, ask fitness questions, or enroll in their live conditioning sessions.
          </p>

          {/* Search & Filter Bar */}
          <div className="pt-4 flex flex-col sm:flex-row items-center gap-3 justify-center max-w-xl mx-auto">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search trainers by name or specialty..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200/80 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-orange-500 transition-colors shadow-sm"
              />
            </div>
          </div>

          {/* Specialty Filter Badges */}
          {specialties.length > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {specialties.map((spec) => (
                <button
                  key={spec}
                  onClick={() => setSelectedSpecialty(spec)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedSpecialty === spec
                      ? "bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-md shadow-orange-500/20"
                      : "bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-orange-500"
                  }`}
                >
                  {spec === "all" ? "All Specialties" : spec}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Trainers Grid */}
        <section>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-80 rounded-3xl bg-slate-200 dark:bg-white/[0.03] animate-pulse border border-slate-200 dark:border-white/5"
                />
              ))}
            </div>
          ) : filteredTrainers.length === 0 ? (
            <div className="text-center py-16 p-8 rounded-3xl bg-white dark:bg-[#0f1422] border border-slate-200/80 dark:border-white/10 space-y-4 max-w-md mx-auto">
              <Users className="w-12 h-12 text-slate-400 dark:text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No Coaches Found
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                We couldn't find any coaches matching "{search}".
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setSelectedSpecialty("all");
                }}
                className="px-4 py-2 rounded-xl bg-orange-500 text-white text-xs font-bold hover:bg-orange-600 transition-colors shadow-sm"
              >
                Clear Search Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTrainers.map((coach) => (
                <div
                  key={coach._id || coach.email}
                  className="group rounded-3xl bg-white dark:bg-[#0f1422] border border-slate-200/80 dark:border-white/[0.08] hover:border-orange-500/40 p-6 flex flex-col justify-between shadow-sm dark:shadow-xl hover:shadow-xl hover:shadow-orange-500/10 hover:-translate-y-1 transition-all"
                >
                  <div className="space-y-4">
                    {/* Coach Head & Avatar */}
                    <div className="flex items-start justify-between">
                      <div className="relative">
                        <img
                          src={coach.image}
                          alt={coach.name}
                          className="w-20 h-20 rounded-2xl object-cover border-2 border-orange-500/30 group-hover:scale-105 transition-transform"
                        />
                        <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#0f1422] absolute -bottom-1 -right-1" />
                      </div>

                      <div className="flex items-center gap-1 text-[10px] font-bold text-orange-600 dark:text-orange-400 bg-orange-500/10 px-2.5 py-1 rounded-full border border-orange-500/20">
                        <ShieldCheck className="w-3 h-3" />
                        Verified
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-orange-500 transition-colors">
                        {coach.name}
                      </h3>
                      <p className="text-xs font-semibold text-orange-500 dark:text-orange-400 mt-0.5">
                        {coach.specialty || "Conditioning & Strength Coach"}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        {coach.email}
                      </p>
                    </div>

                    {/* Stats pill */}
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-white/[0.02] p-2.5 rounded-2xl border border-slate-200/60 dark:border-white/5">
                      <div className="flex items-center gap-1.5">
                        <FolderKanban className="w-3.5 h-3.5 text-orange-500" />
                        <span>{coach.classesCount || 0} Classes</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span>5.0 Rating</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/10 flex items-center gap-2">
                    <Link
                      href={
                        user
                          ? `/dashboard/chat?email=${encodeURIComponent(coach.email)}&name=${encodeURIComponent(coach.name)}`
                          : `/login?redirect=${encodeURIComponent(`/dashboard/chat?email=${coach.email}&name=${coach.name}`)}`
                      }
                      className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-orange-500/20 active:scale-95 transition-all"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Chat with Coach
                    </Link>

                    <Link
                      href={`/classes?search=${encodeURIComponent(coach.name)}`}
                      className="py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                      title="View Classes by this Trainer"
                    >
                      <Dumbbell className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
