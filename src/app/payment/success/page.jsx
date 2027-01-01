"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StudioLoader from "@/components/StudioLoader";
import { useApp } from "@/context/AppContext";
import { generateInvoicePDF } from "@/lib/invoiceGenerator";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  AlertCircle,
  Download,
  Video,
  ArrowRight,
  Calendar,
  CreditCard,
} from "lucide-react";

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const classId = searchParams.get("classId");
  const currencyParam = searchParams.get("currency");
  const { user, loading: authLoading, apiFetch } = useApp();

  const [status, setStatus] = useState("verifying"); // "verifying" | "success" | "error"
  const [booking, setBooking] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const verifiedRef = useRef(false);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      const returnUrl = `/payment/success?session_id=${encodeURIComponent(sessionId || "")}&classId=${encodeURIComponent(classId || "")}`;
      router.push(`/login?redirect=${encodeURIComponent(returnUrl)}`);
      return;
    }

    if (!sessionId) {
      setStatus("error");
      setErrorMsg("Missing Stripe Checkout session ID.");
      return;
    }

    if (verifiedRef.current) return;
    verifiedRef.current = true;

    apiFetch("/api/stripe/verify-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        classId,
        currency: currencyParam,
      }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || "Could not verify subscription payment");
        }
        setBooking(data.booking);
        setStatus("success");
        if (!data.alreadyFulfilled) {
          toast.success("Monthly subscription activated!");
        }
      })
      .catch((err) => {
        setStatus("error");
        setErrorMsg(err.message || "Payment verification failed");
      });
  }, [authLoading, user, sessionId, classId, currencyParam, apiFetch, router]);

  if (status === "verifying" || authLoading) {
    return <StudioLoader className="flex-1" label="Verifying subscription with Stripe" />;
  }

  if (status === "error") {
    return (
      <main className="flex-1 flex items-center justify-center py-16 px-4">
        <div className="w-full max-w-lg p-8 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-lg text-center space-y-5">
          <div className="w-14 h-14 rounded-xl bg-rose-500/10 text-[var(--negative)] flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[var(--text-main)]">
              Verification Incomplete
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-2">
              {errorMsg}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link
              href={classId ? `/payment?classId=${encodeURIComponent(classId)}` : "/classes"}
              className="btn-studio-primary px-5 py-2.5 text-xs inline-flex items-center justify-center"
            >
              Return to Checkout
            </Link>
            <Link
              href="/dashboard/booked-classes"
              className="btn-studio-secondary px-5 py-2.5 text-xs inline-flex items-center justify-center"
            >
              Check Booked Classes
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isBdt = String(booking?.currency || "usd").toLowerCase() === "bdt";
  const displayFee = isBdt
    ? `৳${Number(booking?.price || 0).toLocaleString("en-US")}`
    : `$${Number(booking?.price || 0).toFixed(2)}`;

  const handleDownloadInvoice = () => {
    try {
      generateInvoicePDF({
        bookingId: booking?._id || sessionId,
        transactionId: booking?.stripeSubscriptionId || booking?.transactionId || sessionId,
        userName: user?.name || booking?.userName || "PulseForge Athlete",
        userEmail: user?.email || booking?.userEmail,
        className: booking?.className || "PulseForge Coaching Subscription",
        category: booking?.category || "Fitness Coaching",
        trainerName: booking?.trainerName || "Certified Coach",
        schedule: booking?.schedule || "Monthly Access",
        price: booking?.price || 0,
        currency: booking?.currency || "usd",
        billingMode: booking?.billingMode || "subscription",
        billingInterval: booking?.billingInterval || "month",
        date: new Date(booking?.paidAt || Date.now()).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      });
      toast.success("Official PDF invoice downloaded!");
    } catch {
      toast.error("Failed to generate PDF invoice");
    }
  };

  return (
    <main className="flex-1 py-16 px-4">
      <div className="max-w-xl mx-auto p-8 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-xl space-y-6">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-xl bg-emerald-500/12 text-[var(--positive)] flex items-center justify-center mx-auto border border-emerald-500/25">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--positive)] block">
            Stripe Subscription Active
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-main)]">
            Welcome to {booking?.className || "PulseForge"}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Your recurring monthly coaching subscription has been confirmed by Stripe.
          </p>
        </div>

        <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-main)] p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-[var(--border-main)] pb-2.5">
            <span className="text-[var(--text-muted)]">Monthly Plan Fee</span>
            <span className="font-black text-base text-[var(--text-main)] tabular-nums">
              {displayFee} / month
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--text-muted)]">Billing Currency</span>
            <span className="font-mono font-semibold text-[var(--text-main)] uppercase">
              {booking?.currency || "usd"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--text-muted)] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Coach & Schedule
            </span>
            <span className="font-semibold text-[var(--text-main)] text-right">
              {booking?.trainerName} · {booking?.schedule || "Weekly"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[var(--text-muted)] flex items-center gap-1.5 shrink-0">
              <CreditCard className="w-3.5 h-3.5" /> Subscription Ref
            </span>
            <span className="font-mono text-[11px] text-[var(--text-secondary)] truncate">
              {booking?.stripeSubscriptionId || booking?.transactionId || sessionId}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleDownloadInvoice}
            className="btn-studio-secondary py-3 px-4 text-xs inline-flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Download PDF Receipt
          </button>
          {booking?.classId && (
            <Link
              href={`/live-class/${booking.classId}`}
              className="py-3 px-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Video className="w-4 h-4" />
              Join Live Studio
            </Link>
          )}
        </div>

        <div className="pt-2 border-t border-[var(--border-main)] text-center">
          <Link
            href="/dashboard/booked-classes"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            Go to My Booked Classes <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
      <Navbar />
      <Suspense fallback={<StudioLoader className="flex-1" label="Loading confirmation" />}>
        <SuccessContent />
      </Suspense>
      <Footer />
    </div>
  );
}
