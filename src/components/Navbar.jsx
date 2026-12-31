"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  LayoutDashboard,
  Bell,
  ChevronDown,
  MessageSquare,
} from "lucide-react";

export default function Navbar({ overlay = false }) {
  const pathname = usePathname();
  const { user, role, logout, theme, toggleTheme, notifications } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { name: "Classes", href: "/classes" },
    { name: "Trainers", href: "/trainers" },
    { name: "Forum", href: "/forum" },
  ];

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  // Transparent quiet chrome directly over the full-bleed low-key hero
  const isOverlayTop = overlay && !scrolled && !mobileMenuOpen;

  const headerClass = isOverlayTop
    ? "fixed top-0 inset-x-0 z-50 border-b border-[#f2ede4]/10 bg-transparent text-[#f2ede4] transition-colors duration-200"
    : overlay
    ? "fixed top-0 inset-x-0 z-50 border-b border-[var(--border-main)] bg-[var(--bg-nav)] backdrop-blur-md text-[var(--text-main)] transition-colors duration-200"
    : "sticky top-0 z-50 border-b border-[var(--border-main)] bg-[var(--bg-nav)] backdrop-blur-md text-[var(--text-main)] transition-colors duration-200";

  const mutedText = isOverlayTop
    ? "text-[#f2ede4]/70 hover:text-[#f2ede4]"
    : "text-[var(--text-secondary)] hover:text-[var(--text-main)]";

  const iconBtnClass = isOverlayTop
    ? "h-9 w-9 rounded-lg border border-[#f2ede4]/12 text-[#f2ede4]/75 hover:text-[#f2ede4] hover:border-[#f2ede4]/25 flex items-center justify-center transition-colors"
    : "h-9 w-9 rounded-lg border border-[var(--border-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] flex items-center justify-center transition-colors";

  return (
    <header className={headerClass}>
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div className="flex items-center justify-between h-16">
          {/* Flat editorial wordmark + minimal ember mark */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <span
              className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] shrink-0"
              aria-hidden="true"
            />
            <span className="font-display text-2xl tracking-[0.06em] leading-none pt-0.5">
              PulseForge
            </span>
          </Link>

          {/* Quiet center navigation */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm font-medium transition-colors relative py-1 ${
                    active
                      ? isOverlayTop
                        ? "text-[#f2ede4]"
                        : "text-[var(--text-main)]"
                      : mutedText
                  }`}
                >
                  {link.name}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[var(--accent)]" />
                  )}
                </Link>
              );
            })}

            {user && (
              <Link
                href="/dashboard"
                className={`text-sm font-medium transition-colors relative py-1 ${
                  isActive("/dashboard")
                    ? isOverlayTop
                      ? "text-[#f2ede4]"
                      : "text-[var(--text-main)]"
                    : mutedText
                }`}
              >
                Dashboard
                {isActive("/dashboard") && (
                  <span className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[var(--accent)]" />
                )}
              </Link>
            )}
          </nav>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className={iconBtnClass}
              aria-label="Toggle color theme"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>

            {user && (
              <Link
                href="/dashboard/chat"
                className={iconBtnClass}
                title="Direct messages"
                aria-label="Direct messages"
              >
                <MessageSquare className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            )}

            {user && (
              <div className="relative">
                <button
                  onClick={() => {
                    setNotifOpen(!notifOpen);
                    setUserMenuOpen(false);
                  }}
                  className={`${iconBtnClass} relative`}
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" strokeWidth={1.5} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--accent)]" />
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-2xl p-4 z-50 text-[var(--text-main)]">
                    <div className="flex items-center justify-between pb-3 border-b border-[var(--border-main)]">
                      <span className="text-sm font-medium">Notifications</span>
                      <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                        {notifications.length} total
                      </span>
                    </div>
                    <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-[var(--text-muted)] text-center py-6">
                          No notifications yet
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n._id}
                            className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] text-xs space-y-1"
                          >
                            <div className="flex items-center gap-2 font-medium text-[var(--text-main)]">
                              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                              {n.title}
                            </div>
                            <p className="text-[var(--text-secondary)] leading-relaxed">{n.message}</p>
                            <span className="font-mono text-[11px] text-[var(--text-muted)] block tabular-nums">
                              {new Date(n.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {user ? (
              <div className="relative pl-1">
                <button
                  onClick={() => {
                    setUserMenuOpen(!userMenuOpen);
                    setNotifOpen(false);
                  }}
                  className={`flex items-center gap-2.5 h-9 pl-1 pr-2.5 rounded-lg border transition-colors ${
                    isOverlayTop
                      ? "border-[#f2ede4]/15 hover:border-[#f2ede4]/30 text-[#f2ede4]"
                      : "border-[var(--border-main)] hover:bg-[var(--bg-elevated)] text-[var(--text-main)]"
                  }`}
                >
                  <img
                    src={
                      user.image ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        user.name || "Member"
                      )}&background=1b1b1e&color=f2ede4`
                    }
                    alt={user.name || "User"}
                    className="w-7 h-7 rounded-md object-cover"
                  />
                  <span className="text-xs font-medium hidden lg:block truncate max-w-[96px]">
                    {user.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60" strokeWidth={1.5} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-2xl p-2 z-50 text-[var(--text-main)]">
                    <div className="px-3 py-2.5 border-b border-[var(--border-main)] mb-1">
                      <p className="text-sm font-medium truncate">{user.name}</p>
                      <p className="text-xs text-[var(--text-muted)] truncate">{user.email}</p>
                      <span className="font-mono text-[11px] text-[var(--accent)] mt-1 inline-block capitalize">
                        {role} account
                      </span>
                    </div>

                    <Link
                      href="/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4" strokeWidth={1.5} />
                      Dashboard
                    </Link>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--negative)] hover:bg-[var(--bg-elevated)] transition-colors mt-0.5"
                    >
                      <LogOut className="w-4 h-4" strokeWidth={1.5} />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-4 pl-2">
                <Link
                  href="/login"
                  className={`text-sm font-medium transition-colors ${mutedText}`}
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className={`h-9 px-4 rounded-lg text-sm font-medium inline-flex items-center transition-opacity hover:opacity-90 ${
                    isOverlayTop
                      ? "bg-[#f2ede4] text-[#0d0d0e]"
                      : "bg-[var(--text-main)] text-[var(--bg-main)]"
                  }`}
                >
                  Join studio
                </Link>
              </div>
            )}
          </div>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center gap-2">
            <button onClick={toggleTheme} className={iconBtnClass} aria-label="Toggle color theme">
              {theme === "dark" ? (
                <Sun className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={iconBtnClass}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" strokeWidth={1.5} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--border-main)] bg-[var(--bg-surface)] px-6 py-5 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? "bg-[var(--bg-elevated)] text-[var(--text-main)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"
              }`}
            >
              {link.name}
            </Link>
          ))}

          {user && (
            <Link
              href="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--text-main)] bg-[var(--bg-elevated)]"
            >
              Dashboard
            </Link>
          )}

          <div className="pt-4 mt-2 border-t border-[var(--border-main)]">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-1">
                  <img
                    src={
                      user.image ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        user.name || "Member"
                      )}&background=1b1b1e&color=f2ede4`
                    }
                    alt={user.name}
                    className="w-9 h-9 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text-main)] truncate">{user.name}</p>
                    <p className="text-xs text-[var(--text-muted)] truncate">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full h-10 rounded-lg border border-[var(--border-main)] text-[var(--negative)] text-sm font-medium flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.5} />
                  Log out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-studio-secondary h-10 text-sm inline-flex items-center justify-center"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-studio-primary h-10 text-sm inline-flex items-center justify-center"
                >
                  Join studio
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
