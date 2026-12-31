"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import {
  ArrowRight,
  AlertCircle,
  Clock,
  Plus,
  MessageSquare,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
} from "recharts";

export default function DashboardOverviewPage() {
  const { user, role, apiFetch } = useApp();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!user) return;

    let path = "/api/stats/user";
    if (role === "trainer") path = "/api/stats/trainer";
    if (role === "admin") path = "/api/stats/admin";

    apiFetch(path)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setStats(data))
      .catch(() => {});
  }, [user, role, apiFetch]);

  const roleLabel =
    role === "admin"
      ? "Platform administration"
      : role === "trainer"
      ? "Coaching workspace"
      : "Member workspace";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-[var(--border-main)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="font-mono text-xs text-[var(--text-muted)] capitalize">{roleLabel}</p>
          <h1 className="scene-display text-5xl sm:text-6xl text-[var(--text-main)]">
            Overview
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-lg">
            {role === "admin"
              ? "Users, trainer applications, classes, and session revenue across the studio."
              : role === "trainer"
              ? "Classes, enrolled athletes, and articles published under your profile."
              : "Booked sessions, saved classes, and coach application status."}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <img
            src={
              user?.image ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                user?.name || "Member"
              )}&background=1b1b1e&color=f2ede4`
            }
            alt={user?.name}
            className="w-11 h-11 rounded-lg object-cover grayscale contrast-110"
          />
          <div>
            <p className="text-sm font-medium text-[var(--text-main)]">{user?.name}</p>
            <p className="font-mono text-xs text-[var(--text-muted)]">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* USER OVERVIEW */}
      {role === "user" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-4">
              <span className="text-xs text-[var(--text-muted)] block">Booked classes</span>
              <p className="font-mono text-4xl font-medium text-[var(--text-main)] tabular-nums">
                {stats?.totalBooked || 0}
              </p>
              <Link
                href="/dashboard/booked-classes"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors"
              >
                View schedule <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>

            <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-4">
              <span className="text-xs text-[var(--text-muted)] block">Saved favorites</span>
              <p className="font-mono text-4xl font-medium text-[var(--text-main)] tabular-nums">
                {stats?.totalFavorites || 0}
              </p>
              <Link
                href="/dashboard/favorites"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors"
              >
                View saved classes <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          {/* Trainer Application */}
          <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-sm font-medium text-[var(--text-main)]">
                Trainer application
              </h2>

              {!stats?.trainerApplication && (
                <Link
                  href="/dashboard/apply-trainer"
                  className="btn-studio-secondary h-8 px-3 text-xs inline-flex items-center"
                >
                  Apply now
                </Link>
              )}
            </div>

            {stats?.trainerApplication ? (
              <div className="p-4 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="text-xs text-[var(--text-muted)]">Submitted specialty</span>
                    <p className="text-sm font-medium text-[var(--text-main)]">
                      {stats.trainerApplication.specialty}{" "}
                      <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                        ({stats.trainerApplication.experience} yrs)
                      </span>
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[var(--accent)]">
                    {stats.trainerApplication.status}
                  </span>
                </div>

                {stats.trainerApplication.status === "Rejected" && (
                  <div className="pt-3 border-t border-[var(--border-main)] text-xs text-[var(--negative)] space-y-1">
                    <div className="flex items-center gap-1.5 font-medium">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                      Review feedback
                    </div>
                    <p className="text-[var(--text-secondary)] pl-5 leading-relaxed">
                      {stats.trainerApplication.feedback ||
                        "Your application did not meet our accreditation criteria at this time."}
                    </p>
                  </div>
                )}

                {stats.trainerApplication.status === "Pending" && (
                  <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.5} />
                    Under administrative review
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-[var(--text-secondary)]">
                No application submitted yet. Apply to host classes and coach members directly.
              </p>
            )}
          </div>

          {/* Direct Support Row */}
          <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-[var(--text-main)]">
                Direct coaching messages
              </h3>
              <p className="text-xs text-[var(--text-secondary)] max-w-lg">
                Start a 1-on-1 channel with any certified trainer for training or nutrition questions.
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <Link href="/trainers" className="btn-studio-secondary h-9 px-3.5 text-xs inline-flex items-center">
                Browse coaches
              </Link>
              <Link
                href="/dashboard/chat"
                className="btn-studio-primary h-9 px-3.5 text-xs inline-flex items-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.5} />
                Open chat
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* TRAINER OVERVIEW */}
      {role === "trainer" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-4">
              <span className="text-xs text-[var(--text-muted)] block">Classes created</span>
              <p className="font-mono text-4xl font-medium text-[var(--text-main)] tabular-nums">
                {stats?.totalClasses || 0}
              </p>
              <Link
                href="/dashboard/my-classes"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors"
              >
                Manage classes <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>

            <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-4">
              <span className="text-xs text-[var(--text-muted)] block">Enrolled students</span>
              <p className="font-mono text-4xl font-medium text-[var(--text-main)] tabular-nums">
                {stats?.totalStudents || 0}
              </p>
              <Link
                href="/dashboard/my-classes"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors"
              >
                View attendees <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/add-class"
              className="btn-studio-primary h-10 px-4 text-sm inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              Add class
            </Link>
            <Link
              href="/dashboard/add-forum-post"
              className="btn-studio-secondary h-10 px-4 text-sm inline-flex items-center"
            >
              Write forum article
            </Link>
          </div>
        </div>
      )}

      {/* ADMIN OVERVIEW */}
      {role === "admin" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-3">
              <span className="text-xs text-[var(--text-muted)] block">Registered users</span>
              <p className="font-mono text-4xl font-medium text-[var(--text-main)] tabular-nums">
                {stats?.totalUsers || 0}
              </p>
              <Link
                href="/dashboard/manage-users"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors"
              >
                Manage users <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>

            <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-3">
              <span className="text-xs text-[var(--text-muted)] block">Platform classes</span>
              <p className="font-mono text-4xl font-medium text-[var(--text-main)] tabular-nums">
                {stats?.totalClasses || 0}
              </p>
              <Link
                href="/dashboard/manage-classes"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors"
              >
                Review classes <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>

            <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-3">
              <span className="text-xs text-[var(--text-muted)] block">Booked sessions</span>
              <p className="font-mono text-4xl font-medium text-[var(--accent)] tabular-nums">
                {stats?.totalBookedClasses || 0}
              </p>
              <Link
                href="/dashboard/transactions"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors"
              >
                View transactions <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          {/* Asymmetric Chart Layout (primary revenue chart 7 cols, breakdown 5 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-5">
              <div className="space-y-0.5">
                <h3 className="text-sm font-medium text-[var(--text-main)]">
                  Monthly revenue
                </h3>
                <p className="text-xs text-[var(--text-muted)]">Booking momentum in USD</p>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats?.monthlyData || []}>
                    <defs>
                      <linearGradient id="emberArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#e05a2b" stopOpacity={0.28} />
                        <stop offset="100%" stopColor="#e05a2b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-main)" vertical={false} />
                    <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-surface)",
                        border: "1px solid var(--border-strong)",
                        borderRadius: "8px",
                        fontSize: "12px",
                        color: "var(--text-main)",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="var(--accent)"
                      strokeWidth={1.75}
                      fillOpacity={1}
                      fill="url(#emberArea)"
                      name="Revenue ($)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-5">
              <div className="space-y-0.5">
                <h3 className="text-sm font-medium text-[var(--text-main)]">
                  Bookings by discipline
                </h3>
                <p className="text-xs text-[var(--text-muted)]">Classes vs enrolled sessions</p>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats?.categoryData || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-main)" vertical={false} />
                    <XAxis dataKey="category" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-surface)",
                        border: "1px solid var(--border-strong)",
                        borderRadius: "8px",
                        fontSize: "12px",
                        color: "var(--text-main)",
                      }}
                    />
                    <Bar dataKey="classes" fill="var(--text-muted)" name="Classes" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="bookings" fill="var(--accent)" name="Bookings" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
