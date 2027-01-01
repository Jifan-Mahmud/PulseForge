"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StudioLoader from "@/components/StudioLoader";
import { ArrowLeft, ArrowRight } from "lucide-react";

function CancelContent() {
  const searchParams = useSearchParams();
  const classId = searchParams.get("classId");

  return (
    <main className="flex-1">
      <section className="border-b border-[var(--border-main)] bg-[var(--bg-deep)] py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-4">
          <div className="flex items-center gap-3 font-mono text-xs text-[var(--text-muted)]">
            <span className="w-8 h-px bg-[var(--accent)]" aria-hidden="true" />
            <span>Stripe checkout canceled</span>
          </div>
          <h1 className="scene-display text-[clamp(3.6rem,8vw,6.8rem)] text-[var(--text-main)] leading-[0.86]">
            No charge made
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-lg leading-relaxed">
            You exited the Stripe Checkout page before confirming your subscription. Return anytime to choose USD or BDT.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-4">
            <Link
              href={classId ? `/payment?classId=${encodeURIComponent(classId)}` : "/classes"}
              className="h-11 px-6 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-medium inline-flex items-center gap-2 transition-colors"
            >
              Try checkout again
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
            <Link
              href={classId ? `/classes/${encodeURIComponent(classId)}` : "/classes"}
              className="btn-studio-secondary h-11 px-6 text-xs inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
              {classId ? "Back to class" : "Browse classes"}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function PaymentCancelPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
      <Navbar />
      <Suspense fallback={<StudioLoader className="flex-1" label="Loading checkout status" />}>
        <CancelContent />
      </Suspense>
      <Footer />
    </div>
  );
}
