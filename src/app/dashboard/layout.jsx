"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import {
  LayoutDashboard,
  Utensils,
  Scale,
  MessageCircle,
  CalendarCheck,
  Award,
  Heart,
  PlusCircle,
  FolderKanban,
  FileText,
  Users,
  UserCog,
  CheckSquare,
  DollarSign,
  MessageSquare,
  Menu,
  AlertTriangle,
} from "lucide-react";

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, loading, isBlocked } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, router, pathname]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[var(--border-strong)] border-t-[var(--accent)] rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  const userNav = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "Booked classes", href: "/dashboard/booked-classes", icon: CalendarCheck },
    { name: "Diet and workout", href: "/dashboard/tracker", icon: Utensils },
    { name: "Transformation", href: "/dashboard/transformation", icon: Scale },
    { name: "Coach chat", href: "/dashboard/chat", icon: MessageCircle },
    { name: "Favorites", href: "/dashboard/favorites", icon: Heart },
    { name: "Apply as trainer", href: "/dashboard/apply-trainer", icon: Award },
  ];

  const trainerNav = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "Add class", href: "/dashboard/add-class", icon: PlusCircle },
    { name: "My classes", href: "/dashboard/my-classes", icon: FolderKanban },
    { name: "Client protocols", href: "/dashboard/tracker", icon: Utensils },
    { name: "Student chat", href: "/dashboard/chat", icon: MessageCircle },
    { name: "Add forum post", href: "/dashboard/add-forum-post", icon: FileText },
    { name: "My forum posts", href: "/dashboard/my-forum-posts", icon: MessageSquare },
  ];

  const adminNav = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "Manage users", href: "/dashboard/manage-users", icon: Users },
    { name: "Applied trainers", href: "/dashboard/applied-trainers", icon: CheckSquare },
    { name: "Manage trainers", href: "/dashboard/manage-trainers", icon: UserCog },
    { name: "Manage classes", href: "/dashboard/manage-classes", icon: FolderKanban },
    { name: "Diet protocols", href: "/dashboard/tracker", icon: Utensils },
    { name: "Transformations", href: "/dashboard/transformation", icon: Scale },
    { name: "Support chat", href: "/dashboard/chat", icon: MessageCircle },
    { name: "Transactions", href: "/dashboard/transactions", icon: DollarSign },
    { name: "Forum moderation", href: "/dashboard/manage-forum", icon: MessageSquare },
    { name: "Add forum post", href: "/dashboard/add-forum-post", icon: PlusCircle },
  ];

  let currentNav = userNav;
  if (role === "trainer") currentNav = trainerNav;
  if (role === "admin") currentNav = adminNav;

  const isActive = (href) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
      <Navbar />

      {isBlocked && (
        <div className="w-full bg-[var(--negative)]/10 border-b border-[var(--negative)]/25 px-6 py-2.5 text-[var(--negative)] text-xs flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>
            Account notice: your account is currently restricted by administrators. Browsing remains available, while bookings and edits are paused.
          </span>
        </div>
      )}

      <div className="flex-1 flex flex-col md:flex-row max-w-[1440px] w-full mx-auto px-6 lg:px-10 py-8 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex flex-col w-60 shrink-0 p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] h-fit sticky top-24 space-y-6">
          {/* User Identity */}
          <div className="flex items-center gap-3 pb-4 border-b border-[var(--border-main)]">
            <img
              src={
                user.image ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  user.name || "Member"
                )}&background=1b1b1e&color=f2ede4`
              }
              alt={user.name}
              className="w-10 h-10 rounded-lg object-cover grayscale contrast-110 shrink-0"
            />
            <div className="overflow-hidden min-w-0">
              <p className="text-sm font-medium text-[var(--text-main)] truncate">{user.name}</p>
              <span className="font-mono text-[11px] text-[var(--accent)] capitalize block">
                {role} portal
              </span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-1" aria-label="Dashboard navigation">
            <span className="text-[11px] font-medium text-[var(--text-muted)] px-2.5 block mb-2">
              Workspace
            </span>
            {currentNav.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-2.5 h-9 px-2.5 rounded-lg text-[13px] font-medium transition-colors border ${
                    active
                      ? "bg-[var(--bg-elevated)] text-[var(--text-main)] border-[var(--border-main)]"
                      : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)]/60"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? "text-[var(--accent)]" : "text-[var(--text-muted)]"}`}
                    strokeWidth={1.5}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Subtle role note */}
          <div className="pt-4 border-t border-[var(--border-main)] text-xs text-[var(--text-muted)] leading-relaxed px-1">
            {role === "user" && "Apply for trainer access from the sidebar to publish classes."}
            {role === "trainer" && "Trainer access active. Manage sessions and student protocols."}
            {role === "admin" && "Administrator access active across users, classes, and forum."}
          </div>
        </aside>

        {/* Mobile Sidebar Toggle */}
        <div className="md:hidden w-full">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-between h-11 px-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-main)] text-sm font-medium text-[var(--text-main)]"
          >
            <span className="flex items-center gap-2">
              <Menu className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
              Workspace menu
            </span>
            <span className="font-mono text-xs text-[var(--accent)] capitalize">{role}</span>
          </button>

          {sidebarOpen && (
            <div className="mt-2 p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-1">
              {currentNav.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-2.5 h-9 px-3 rounded-lg text-sm font-medium ${
                      active
                        ? "bg-[var(--bg-elevated)] text-[var(--text-main)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
