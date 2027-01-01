"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StudioLoader from "@/components/StudioLoader";
import { XCircle, ArrowLeft, RefreshCw } from "lucide-react";

function CancelContent() {
  const searchParams = useSearchParams();
  const classId = searchParams.get("classId");

  return (
    <main className="flex-1 flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-lg p-8 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-lg text-center space-y-6">
        <div className="w-14 h-14 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--text-muted)] flex items-center justify-center mx-auto">
          <XCircle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)] block">
            Checkout Canceled
          </span>
          <h1 className="text-2xl font-black text-[var(--text-main)]">
            No Charge Was Made
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            You canceled the Stripe Checkout session before confirming your subscription. You can return anytime and choose USD or BDT.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href={classId ? `/payment?classId=${encodeURIComponent(classId)}` : "/classes"}
            className="btn-studio-primary px-5 py-2.5 text-xs inline-flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try Checkout Again
          </Link>
          <Link
            href={classId ? `/classes/${encodeURIComponent(classId)}` : "/classes"}
            className="btn-studio-secondary px-5 py-2.5 text-xs inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {classId ? "Back to Class" : "Browse Classes"}
          </Link>
        </div>
      </div>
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
