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
  Check,
  AlertCircle,
  Download,
  Video,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const classId = searchParams.get("classId");
  const currencyParam = searchParams.get("currency");
  const { user, loading: authLoading, apiFetch } = useApp();

  const [status, setStatus] = useState("verifying");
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
          toast.success("Monthly subscription activated");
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
      <main className="flex-1 flex items-center justify-center py-20 px-6">
        <div className="w-full max-w-lg rounded-lg bg-[var(--bg-surface)] border border-[var(--border-main)] p-8 sm:p-10 space-y-6">
          <div className="space-y-3">
            <AlertCircle className="w-8 h-8 text-[var(--negative)]" strokeWidth={1.5} />
            <p className="font-mono text-xs text-[var(--negative)]">
              Verification incomplete
            </p>
            <h1 className="scene-display text-5xl text-[var(--text-main)] leading-[0.88]">
              Could not confirm
            </h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {errorMsg}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-[var(--border-main)]">
            <Link
              href={classId ? `/payment?classId=${encodeURIComponent(classId)}` : "/classes"}
              className="btn-studio-primary h-11 px-5 text-xs inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
              Return to checkout
            </Link>
            <Link
              href="/dashboard/booked-classes"
              className="btn-studio-secondary h-11 px-5 text-xs inline-flex items-center"
            >
              Booked classes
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
      toast.success("Official PDF receipt downloaded");
    } catch {
      toast.error("Failed to generate PDF receipt");
    }
  };

  return (
    <main className="flex-1">
      <section className="border-b border-[var(--border-main)] bg-[var(--bg-deep)] py-14 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-4">
          <p className="inline-flex items-center gap-2 font-mono text-xs text-[var(--positive)]">
            <Check className="w-3.5 h-3.5" strokeWidth={2} />
            Stripe subscription active
          </p>
          <h1 className="scene-display text-[clamp(3.2rem,7vw,6.2rem)] text-[var(--text-main)] leading-[0.86]">
            {booking?.className || "Enrollment confirmed"}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-lg leading-relaxed">
            Your recurring monthly coaching subscription has been verified by Stripe and added to your studio dashboard.
          </p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-6 lg:px-10 py-14 space-y-8">
        <dl className="border-t border-b border-[var(--border-main)] divide-y divide-[var(--border-main)] text-xs">
          <div className="py-4 flex items-center justify-between gap-4">
            <dt className="font-mono text-[var(--text-muted)]">Monthly rate</dt>
            <dd className="font-mono text-xl font-medium text-[var(--text-main)] tabular-nums">
              {displayFee} <span className="text-xs text-[var(--text-muted)]">/ month</span>
            </dd>
          </div>
          <div className="py-4 flex items-center justify-between gap-4">
            <dt className="font-mono text-[var(--text-muted)]">Currency</dt>
            <dd className="font-mono text-[var(--text-main)] uppercase">
              {booking?.currency || "usd"}
            </dd>
          </div>
          <div className="py-4 flex items-center justify-between gap-4">
            <dt className="font-mono text-[var(--text-muted)]">Coach &amp; schedule</dt>
            <dd className="text-[var(--text-main)] text-right">
              {booking?.trainerName} · {booking?.schedule || "Weekly"}
            </dd>
          </div>
          <div className="py-4 flex items-center justify-between gap-4">
            <dt className="font-mono text-[var(--text-muted)] shrink-0">Subscription ref</dt>
            <dd className="font-mono text-[11px] text-[var(--text-secondary)] truncate">
              {booking?.stripeSubscriptionId || booking?.transactionId || sessionId}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-3">
          {booking?.classId && (
            <Link
              href={`/live-class/${booking.classId}`}
              className="h-11 px-5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-medium inline-flex items-center gap-2 transition-colors"
            >
              <Video className="w-4 h-4" strokeWidth={1.5} />
              Join live studio
            </Link>
          )}
          <button
            type="button"
            onClick={handleDownloadInvoice}
            className="btn-studio-secondary h-11 px-5 text-xs inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            Download PDF receipt
          </button>
          <Link
            href="/dashboard/booked-classes"
            className="btn-studio-primary h-11 px-5 text-xs inline-flex items-center gap-2"
          >
            Booked classes
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      </section>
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
