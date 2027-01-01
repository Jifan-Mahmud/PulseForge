"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { CalendarCheck, ArrowRight, Download, Video, Calendar, Sparkles } from "lucide-react";
import { generateInvoicePDF } from "@/lib/invoiceGenerator";
import toast from "react-hot-toast";

export default function BookedClassesPage() {
  const { user, BACKEND_URL } = useApp();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetch(`${BACKEND_URL}/api/bookings/my`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setBookings(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user, BACKEND_URL]);

  const handleDownloadInvoice = (b) => {
    try {
      generateInvoicePDF({
        bookingId: b._id || `BOOK-${Date.now()}`,
        transactionId: b.transactionId || `tx_${Math.random().toString(36).substring(2, 9)}`,
        userName: user?.name || b.userName || "PulseForge Athlete",
        userEmail: user?.email || b.userEmail,
        className: b.className || "Elite Conditioning Class",
        category: b.category || "Fitness Conditioning",
        trainerName: b.trainerName || "Certified Master Trainer",
        schedule: b.schedule || "Scheduled Session",
        price: b.price || 49.99,
        currency: b.currency || "usd",
        billingMode: b.billingMode || "one-time",
        billingInterval: b.billingInterval || null,
        date: new Date(b.paidAt || b.createdAt || Date.now()).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      });
      toast.success("Branded PDF Invoice downloaded successfully!");
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast.error("Failed to generate PDF. Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[var(--text-main)] flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-emerald-400" />
            My Booked Classes
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Review sessions you have enrolled in, join live workout streams, and download official payment receipts.
          </p>
        </div>
        <Link
          href="/classes"
          className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/20 text-xs font-bold transition-all"
        >
          <Sparkles className="w-3.5 h-3.5" /> Book More Classes
        </Link>
      </div>

      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center">
            <div className="flex flex-col items-center gap-3 py-8" role="status" aria-label="Loading"><div className="relative w-36 h-[2px] bg-[var(--border-strong)] overflow-hidden rounded-full"><div className="studio-loader-bar absolute inset-y-0 left-0 w-2/5 bg-[var(--accent)] rounded-full" /></div><span className="font-mono text-[11px] text-[var(--text-muted)]">Loading</span></div>
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-16 text-center space-y-4">
            <CalendarCheck className="w-12 h-12 text-[var(--text-muted)] mx-auto" />
            <h3 className="text-base font-bold text-[var(--text-main)]">No Booked Classes Yet</h3>
            <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto">
              You haven't enrolled in any training classes yet. Browse our catalog to find sessions matching your goals.
            </p>
            <Link
              href="/classes"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-xs"
            >
              Browse Classes <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-elevated)] text-[var(--text-muted)] uppercase font-bold tracking-wider border-b border-[var(--border-main)]">
                <tr>
                  <th className="py-4 px-6">Class Name</th>
                  <th className="py-4 px-6">Trainer</th>
                  <th className="py-4 px-6">Schedule</th>
                  <th className="py-4 px-6">Paid Fee</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-main)]">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-[var(--bg-elevated)] transition-colors">
                    <td className="py-4 px-6">
                      <span className="font-bold text-[var(--text-main)] block text-sm">
                        {b.className}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
                        TX: {b.transactionId}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-[var(--text-secondary)] font-medium">
                      Coach {b.trainerName}
                    </td>
                    <td className="py-4 px-6 text-[var(--text-secondary)]">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                        {b.schedule}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {String(b.currency || "usd").toLowerCase() === "bdt"
                        ? `৳${Number(b.price || 0).toLocaleString("en-US")}`
                        : `$${b.price}`}
                      {b.billingMode === "subscription" && (
                        <span className="text-[10px] font-mono text-[var(--text-muted)] block">
                          / {b.billingInterval || "month"}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Live Video Button */}
                        <Link
                          href={`/live-class/${b.classId}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white font-bold text-xs border border-red-500/20 transition-all shadow-sm"
                          title="Join Live Workout Video Stream"
                        >
                          <Video className="w-3.5 h-3.5 animate-pulse" />
                          <span>Join Live</span>
                        </Link>

                        {/* PDF Download Button */}
                        <button
                          onClick={() => handleDownloadInvoice(b)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-500/10 hover:bg-orange-500 text-orange-400 hover:text-white font-bold text-xs border border-orange-500/20 transition-all"
                          title="Download Official PDF Payment Receipt"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Invoice</span>
                        </button>

                        {/* View Details */}
                        <Link
                          href={`/classes/${b.classId}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-emerald-500 hover:text-black font-semibold text-xs border border-[var(--border-main)] hover:border-emerald-500 transition-all"
                        >
                          Details
                        </Link>
                      </div>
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
