"use client";

import React from "react";
import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full bg-[var(--bg-deep)] border-t border-[var(--border-main)] text-[var(--text-secondary)] pt-16 pb-10 transition-colors">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[var(--border-main)]">
          {/* Brand summary */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <span className="font-display text-2xl tracking-[0.06em] text-[var(--text-main)] leading-none pt-0.5">
                PulseForge
              </span>
            </Link>
            <p className="text-sm text-[var(--text-secondary)] max-w-sm leading-relaxed">
              Strength, conditioning, and coached sessions in one focused platform. Book classes, follow custom protocols, and train with certified coaches.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="w-9 h-9 rounded-lg border border-[var(--border-main)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-lg border border-[var(--border-main)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="w-9 h-9 rounded-lg border border-[var(--border-main)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
              <a
                href="https://github.com/Jifan-Mahmud/PulseForge"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="w-9 h-9 rounded-lg border border-[var(--border-main)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Directory */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-medium text-[var(--text-main)]">Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/" className="hover:text-[var(--text-main)] transition-colors">Home</Link></li>
              <li><Link href="/classes" className="hover:text-[var(--text-main)] transition-colors">Classes</Link></li>
              <li><Link href="/trainers" className="hover:text-[var(--text-main)] transition-colors">Trainers</Link></li>
              <li><Link href="/forum" className="hover:text-[var(--text-main)] transition-colors">Forum</Link></li>
              <li><Link href="/dashboard" className="hover:text-[var(--text-main)] transition-colors">Portal</Link></li>
            </ul>
          </div>

          {/* Programs */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-medium text-[var(--text-main)]">Programs</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/classes?category=HIIT" className="hover:text-[var(--text-main)] transition-colors">High-intensity intervals</Link></li>
              <li><Link href="/classes?category=Strength" className="hover:text-[var(--text-main)] transition-colors">Strength and hypertrophy</Link></li>
              <li><Link href="/classes?category=Yoga" className="hover:text-[var(--text-main)] transition-colors">Vinyasa and mobility</Link></li>
              <li><Link href="/classes?category=Cardio" className="hover:text-[var(--text-main)] transition-colors">Endurance cardio</Link></li>
              <li><Link href="/classes?category=CrossFit" className="hover:text-[var(--text-main)] transition-colors">Conditioning and CrossFit</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-medium text-[var(--text-main)]">Studio desk</h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>450 Lexington Ave, New York, NY 10017</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[var(--text-muted)] shrink-0" strokeWidth={1.5} />
                <span className="tabular-nums">+1 (800) 489-3674</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[var(--text-muted)] shrink-0" strokeWidth={1.5} />
                <span>support@pulseforge.fit</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Monumental subtle footer wordmark */}
        <div className="pt-10 pb-8 border-b border-[var(--border-main)] overflow-hidden select-none" aria-hidden="true">
          <p className="scene-display text-[clamp(4.5rem,17vw,15rem)] text-[var(--text-main)] opacity-[0.06] leading-[0.8] whitespace-nowrap text-center">
            PulseForge
          </p>
        </div>

        {/* Bottom row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--text-muted)] gap-4">
          <p className="font-mono">PulseForge Studio — 2026</p>
          <div className="flex gap-6">
            <Link href="/classes" className="hover:text-[var(--text-main)] transition-colors">Schedule</Link>
            <Link href="/dashboard/apply-trainer" className="hover:text-[var(--text-main)] transition-colors">Coaching</Link>
            <Link href="/dashboard/chat" className="hover:text-[var(--text-main)] transition-colors">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
