"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StudioLoader from "@/components/StudioLoader";
import { useApp } from "@/context/AppContext";
import toast from "react-hot-toast";
import {
  ShieldCheck,
  Check,
  Lock,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Tag,
  Globe,
  ExternalLink,
  Video,
} from "lucide-react";

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const classId = searchParams.get("classId");
  const { user, loading: authLoading, BACKEND_URL, apiFetch } = useApp();

  const [classData, setClassData] = useState(null);
  const [alreadyBooked, setAlreadyBooked] = useState(false);
  const [exchangeRateBdt, setExchangeRateBdt] = useState(120);
  const [isRealStripe, setIsRealStripe] = useState(true);
  const [currency, setCurrency] = useState("usd"); // "usd" | "bdt"
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      toast.error("Please login to proceed with checkout");
      router.push(`/login?redirect=/payment?classId=${encodeURIComponent(classId || "")}`);
      return;
    }

    if (!classId) {
      toast.error("No class selected for checkout");
      router.push("/classes");
      return;
    }

    let cancelled = false;

    async function loadCheckout() {
      try {
        const [classRes, configRes, checkRes] = await Promise.all([
          fetch(`${BACKEND_URL}/api/classes/${classId}`),
          fetch(`${BACKEND_URL}/api/stripe/config`).catch(() => null),
          user ? apiFetch(`/api/bookings/check/${classId}`).catch(() => null) : Promise.resolve(null),
        ]);

        if (!classRes.ok) {
          throw new Error("Class not found");
        }

        const cls = await classRes.json();
        const cfg = configRes && configRes.ok ? await configRes.json() : null;
        const bookingCheck = checkRes && checkRes.ok ? await checkRes.json() : null;

        if (cancelled) return;
        setClassData(cls);
        if (cfg?.exchangeRateBdt) setExchangeRateBdt(Number(cfg.exchangeRateBdt) || 120);
        if (typeof cfg?.isRealStripe === "boolean") setIsRealStripe(cfg.isRealStripe);
        if (bookingCheck?.booked) setAlreadyBooked(true);
        setLoading(false);
      } catch {
        if (cancelled) return;
        toast.error("Failed to load class information");
        router.push("/classes");
      }
    }

    loadCheckout();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, classId, BACKEND_URL, apiFetch, router]);

  const usdPrice = Math.max(0.5, Number(classData?.price || 0));
  const bdtPrice = Math.max(70, Math.round(usdPrice * exchangeRateBdt));
  const formattedPrice =
    currency === "bdt"
      ? `৳${bdtPrice.toLocaleString("en-US")}`
      : `$${usdPrice.toFixed(2)}`;

  const handleHostedCheckout = async () => {
    if (!classData?._id) return;
    setRedirecting(true);
    setCheckoutError("");

    try {
      const res = await apiFetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId: classData._id,
          currency,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        const msg = data.message || "Could not start Stripe Checkout session";
        setCheckoutError(msg);
        toast.error(msg);
        setRedirecting(false);
        return;
      }

      window.location.assign(data.url);
    } catch (err) {
      const msg = err.message || "Network error starting Stripe Checkout";
      setCheckoutError(msg);
      toast.error(msg);
      setRedirecting(false);
    }
  };

  if (loading || authLoading) {
    return (
      <>
        <Navbar />
        <StudioLoader className="flex-1" label="Preparing Stripe Checkout" />
      </>
    );
  }

  return (
    <>
      <Navbar overlay />
      <main className="flex-1">
      {/* ============================================================
          LOW-KEY EDITORIAL CHECKOUT STAGE
          ============================================================ */}
      <section className="relative overflow-hidden bg-[#0d0d0e] text-[#f2ede4] border-b border-[var(--border-main)]">
        <img
          src={classData?.image || "/images/studio-plates.jpg"}
          alt={classData?.name || "PulseForge Checkout"}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-50 select-none"
        />
        <div className="absolute inset-0 hero-vignette pointer-events-none" />

        <div
          className="absolute inset-x-0 bottom-[-14%] pointer-events-none select-none overflow-hidden px-4 sm:px-8"
          aria-hidden="true"
        >
          <p className="scene-display text-[clamp(5rem,17vw,15rem)] text-[#f2ede4]/[0.055] whitespace-nowrap leading-[0.8]">
            Checkout
          </p>
        </div>

        <div className="h-16 shrink-0" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-10 py-12 lg:py-16 space-y-4">
          <Link
            href={`/classes/${classId}`}
            className="inline-flex items-center gap-2 font-mono text-xs text-[#f2ede4]/70 hover:text-[#f2ede4] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            Back to {classData?.name || "class"}
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5">
              <div className="flex items-center gap-3 font-mono text-xs text-[#f2ede4]/70">
                <span className="w-8 h-px bg-[#e05a2b]" aria-hidden="true" />
                <span>Stripe hosted checkout · Monthly subscription</span>
              </div>
              <h1 className="scene-display text-[clamp(3.2rem,7vw,6.2rem)] text-[#f2ede4] leading-[0.86]">
                Complete enrollment
              </h1>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs text-[#f2ede4]/75">
              <ShieldCheck className="w-4 h-4 text-[#e05a2b]" strokeWidth={1.5} />
              <span>PCI-DSS Level 1 · Hosted by Stripe</span>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          ARCHITECTURAL 12-COLUMN CHECKOUT LEDGER
          ============================================================ */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left 5 columns: Subscription Order Ledger */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="font-mono text-xs text-[var(--text-muted)]">
                01 — Order summary
              </p>
              <h2 className="scene-display text-4xl text-[var(--text-main)] leading-[0.9]">
                {classData?.name}
              </h2>
            </div>

            <div className="aspect-[16/10] w-full rounded-lg overflow-hidden border border-[var(--border-main)] bg-[#0d0d0e]">
              <img
                src={classData?.image || "/images/studio-plates.jpg"}
                alt={classData?.name}
                className="w-full h-full object-cover"
              />
            </div>

            <dl className="border-t border-b border-[var(--border-main)] divide-y divide-[var(--border-main)] text-xs">
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="font-mono text-[var(--text-muted)]">Discipline</dt>
                <dd className="font-medium text-[var(--text-main)]">{classData?.category}</dd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="font-mono text-[var(--text-muted)]">Lead coach</dt>
                <dd className="font-medium text-[var(--text-main)]">{classData?.trainerName}</dd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="font-mono text-[var(--text-muted)]">Duration</dt>
                <dd className="font-medium text-[var(--text-main)] tabular-nums">
                  {classData?.duration || "60 mins"}
                </dd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="font-mono text-[var(--text-muted)]">Schedule</dt>
                <dd className="font-medium text-[var(--text-main)]">
                  {classData?.schedule || "Weekly sessions"}
                </dd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="font-mono text-[var(--text-muted)]">Billing cycle</dt>
                <dd className="font-medium text-[var(--text-main)]">Monthly · Cancel anytime</dd>
              </div>
            </dl>

            <div className="flex items-end justify-between gap-4 pt-1">
              <div>
                <p className="font-mono text-xs text-[var(--text-muted)]">Due today</p>
                <p className="font-mono text-[11px] text-[var(--text-muted)] uppercase mt-0.5">
                  {currency} recurring plan
                </p>
              </div>
              <p className="font-mono text-3xl sm:text-4xl font-medium text-[var(--text-main)] tabular-nums">
                {formattedPrice}
                <span className="text-xs text-[var(--text-muted)] font-normal ml-1">/mo</span>
              </p>
            </div>
          </aside>

          {/* Right 7 columns: Currency & Hosted Redirect Control */}
          <div className="lg:col-span-7 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-main)] p-7 sm:p-10 space-y-8">
            {alreadyBooked ? (
              <div className="py-6 space-y-6">
                <div className="space-y-2">
                  <p className="inline-flex items-center gap-2 font-mono text-xs text-[var(--positive)]">
                    <Check className="w-3.5 h-3.5" strokeWidth={2} />
                    Active enrollment
                  </p>
                  <h2 className="scene-display text-4xl sm:text-5xl text-[var(--text-main)]">
                    Subscription active
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)] max-w-md leading-relaxed">
                    You already hold an active enrollment for {classData?.name}. Open your booked classes to download your PDF receipt or join the live studio.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/dashboard/booked-classes"
                    className="btn-studio-primary h-11 px-5 text-xs inline-flex items-center gap-2"
                  >
                    Booked classes
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </Link>
                  <Link
                    href={`/live-class/${classId}`}
                    className="btn-studio-secondary h-11 px-5 text-xs inline-flex items-center gap-2"
                  >
                    <Video className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Join live studio
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {/* 02 — Billing currency */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs text-[var(--text-muted)] flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} />
                      02 — Select billing currency
                    </p>
                    <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                      1 USD ≈ {exchangeRateBdt} BDT
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrency("usd");
                        setCheckoutError("");
                      }}
                      className={`p-5 rounded-lg border text-left transition-colors ${
                        currency === "usd"
                          ? "bg-[var(--accent-soft)] border-[var(--accent)]"
                          : "bg-[var(--bg-input)] border-[var(--border-main)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-medium text-[var(--text-main)]">
                          USD ($)
                        </span>
                        <span
                          className={`w-2.5 h-2.5 rounded-full border ${
                            currency === "usd"
                              ? "bg-[var(--accent)] border-[var(--accent)]"
                              : "border-[var(--border-strong)]"
                          }`}
                        />
                      </div>
                      <p className="font-mono text-2xl font-medium text-[var(--text-main)] mt-3 tabular-nums">
                        ${usdPrice.toFixed(2)}
                        <span className="text-xs font-normal text-[var(--text-muted)] ml-1">/ mo</span>
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-1">
                        US Dollar · International cards
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCurrency("bdt");
                        setCheckoutError("");
                      }}
                      className={`p-5 rounded-lg border text-left transition-colors ${
                        currency === "bdt"
                          ? "bg-[var(--accent-soft)] border-[var(--accent)]"
                          : "bg-[var(--bg-input)] border-[var(--border-main)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-medium text-[var(--text-main)]">
                          BDT (৳)
                        </span>
                        <span
                          className={`w-2.5 h-2.5 rounded-full border ${
                            currency === "bdt"
                              ? "bg-[var(--accent)] border-[var(--accent)]"
                              : "border-[var(--border-strong)]"
                          }`}
                        />
                      </div>
                      <p className="font-mono text-2xl font-medium text-[var(--text-main)] mt-3 tabular-nums">
                        ৳{bdtPrice.toLocaleString("en-US")}
                        <span className="text-xs font-normal text-[var(--text-muted)] ml-1">/ mo</span>
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-1">
                        Bangladeshi Taka · Stripe hosted
                      </p>
                    </button>
                  </div>
                </div>

                {/* 03 — Hosted Checkout Details */}
                <div className="border-t border-b border-[var(--border-main)] divide-y divide-[var(--border-main)] text-xs text-[var(--text-secondary)]">
                  <div className="py-3.5 flex items-center gap-3">
                    <RefreshCw className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" strokeWidth={1.5} />
                    <span>Recurring monthly subscription verified server-side via Stripe</span>
                  </div>
                  <div className="py-3.5 flex items-center gap-3">
                    <Tag className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" strokeWidth={1.5} />
                    <span>Promotion and coupon codes supported directly on Stripe Checkout</span>
                  </div>
                  <div className="py-3.5 flex items-center gap-3">
                    <Lock className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" strokeWidth={1.5} />
                    <span>
                      Card details stay strictly on{" "}
                      <span className="font-mono text-[var(--text-main)]">checkout.stripe.com</span>{" "}
                      — never on our servers
                    </span>
                  </div>
                </div>

                {!isRealStripe && (
                  <p className="p-3.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)]/25 text-xs text-[var(--accent)]">
                    Local demo mode is active because <code className="font-mono">STRIPE_SECRET_KEY</code> is not set in <code className="font-mono">backend/.env</code>. Production redirects to Stripe Checkout.
                  </p>
                )}

                {checkoutError && (
                  <p className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-[var(--negative)]">
                    {checkoutError}
                  </p>
                )}

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleHostedCheckout}
                    disabled={redirecting}
                    className="w-full h-12 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {redirecting ? (
                      <>
                        <StudioLoader compact label="Redirecting to Stripe" />
                        Redirecting to Stripe Checkout
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" strokeWidth={1.5} />
                        Subscribe {formattedPrice}/month via Stripe
                        <ExternalLink className="w-3.5 h-3.5 opacity-80" strokeWidth={1.5} />
                      </>
                    )}
                  </button>

                  <p className="text-[11px] font-mono text-center text-[var(--text-muted)]">
                    Billing account: {user?.email} · Currency: {currency.toUpperCase()}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
    </>
  );
}

export default function PaymentPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
      <Suspense
        fallback={
          <>
            <Navbar />
            <StudioLoader className="flex-1" label="Preparing Stripe Checkout" />
          </>
        }
      >
        <PaymentContent />
      </Suspense>
      <Footer />
    </div>
  );
}
