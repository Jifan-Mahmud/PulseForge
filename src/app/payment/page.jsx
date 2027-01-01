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
  CheckCircle2,
  Lock,
  ArrowLeft,
  ArrowRight,
  CreditCard,
  RefreshCw,
  Tag,
  Globe,
  ExternalLink,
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
      } catch (err) {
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

      // Official Stripe Checkout Quickstart redirect to checkout.stripe.com
      window.location.assign(data.url);
    } catch (err) {
      const msg = err.message || "Network error starting Stripe Checkout";
      setCheckoutError(msg);
      toast.error(msg);
      setRedirecting(false);
    }
  };

  if (loading || authLoading) {
    return <StudioLoader className="flex-1" label="Preparing Stripe Checkout" />;
  }

  return (
    <main className="flex-1 py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href={`/classes/${classId}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> Cancel & Return to Class Details
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Subscription Summary */}
          <div className="lg:col-span-5 p-6 sm:p-7 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-sm dark:shadow-xl space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent)] font-medium">
                  Monthly Subscription
                </span>
                <h2 className="text-xl font-black text-[var(--text-main)] mt-1">
                  {classData?.name}
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/25 shrink-0">
                Recurring
              </span>
            </div>

            <div className="relative h-44 rounded-xl overflow-hidden border border-[var(--border-main)]">
              <img
                src={classData?.image}
                alt={classData?.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--bg-surface)]/92 text-[var(--text-main)] border border-[var(--border-main)] shadow-sm">
                {classData?.category}
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center justify-between py-1.5 border-b border-[var(--border-main)]">
                <span className="text-[var(--text-muted)]">Master Coach</span>
                <span className="font-semibold text-[var(--text-main)]">
                  {classData?.trainerName}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[var(--border-main)]">
                <span className="text-[var(--text-muted)]">Duration</span>
                <span className="font-semibold text-[var(--text-main)]">
                  {classData?.duration || "60 mins"}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[var(--border-main)]">
                <span className="text-[var(--text-muted)]">Schedule</span>
                <span className="font-semibold text-[var(--text-main)]">
                  {classData?.schedule || "Weekly sessions"}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[var(--border-main)]">
                <span className="text-[var(--text-muted)]">Billing Cycle</span>
                <span className="font-semibold text-[var(--text-main)]">
                  Billed Monthly (Cancel Anytime)
                </span>
              </div>
            </div>

            <div className="pt-2 flex items-baseline justify-between">
              <div>
                <span className="text-xs font-medium text-[var(--text-muted)] block">
                  Due today
                </span>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  {currency.toUpperCase()} subscription
                </span>
              </div>
              <div className="text-right">
                <span className="text-3xl font-black text-[var(--text-main)] tabular-nums">
                  {formattedPrice}
                </span>
                <span className="text-xs text-[var(--text-muted)] font-medium ml-1">
                  / month
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Official Stripe Hosted Checkout Launcher */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-lg dark:shadow-2xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-[var(--text-main)] flex items-center gap-2.5">
                  <CreditCard className="w-5 h-5 text-[var(--accent)]" />
                  Stripe Hosted Checkout
                </h1>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  Official Stripe-hosted subscription checkout page with encrypted payment handling.
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1 rounded-full border border-[var(--accent)]/25 font-semibold">
                <ShieldCheck className="w-4 h-4" /> PCI-DSS Level 1
              </div>
            </div>

            {alreadyBooked ? (
              <div className="p-8 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 text-center space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[var(--accent)]/15 text-[var(--accent)] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[var(--text-main)]">
                    Subscription Already Active
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1.5 max-w-sm mx-auto">
                    You already have an active enrollment for this class. Manage your sessions or join live streams from your dashboard.
                  </p>
                </div>
                <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                  <Link
                    href="/dashboard/booked-classes"
                    className="btn-studio-primary py-2.5 px-5 text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    View Booked Classes <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href={`/live-class/${classId}`}
                    className="btn-studio-secondary py-2.5 px-5 text-xs inline-flex items-center justify-center"
                  >
                    Join Live Studio
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {/* Currency Switcher: USD + BDT */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-[var(--text-main)] flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-[var(--accent)]" />
                      Select Billing Currency
                    </label>
                    <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                      1 USD ≈ {exchangeRateBdt} BDT
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrency("usd");
                        setCheckoutError("");
                      }}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        currency === "usd"
                          ? "bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-main)]"
                          : "bg-[var(--bg-input)] border-[var(--border-main)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-[var(--text-main)]">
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
                      <p className="text-xl font-black text-[var(--text-main)] mt-2 tabular-nums">
                        ${usdPrice.toFixed(2)}
                        <span className="text-xs font-normal text-[var(--text-muted)]"> / month</span>
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        US Dollar · International cards
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCurrency("bdt");
                        setCheckoutError("");
                      }}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        currency === "bdt"
                          ? "bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-main)]"
                          : "bg-[var(--bg-input)] border-[var(--border-main)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-[var(--text-main)]">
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
                      <p className="text-xl font-black text-[var(--text-main)] mt-2 tabular-nums">
                        ৳{bdtPrice.toLocaleString("en-US")}
                        <span className="text-xs font-normal text-[var(--text-muted)]"> / month</span>
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        Bangladeshi Taka · Charged via Stripe
                      </p>
                    </button>
                  </div>
                </div>

                {/* What's included on Stripe's Hosted Page */}
                <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-main)] space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <RefreshCw className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                    <span>Recurring monthly subscription verified server-side via Stripe</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <Tag className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                    <span>Promotion and coupon codes supported directly on Stripe Checkout</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <Lock className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                    <span>
                      Card details stay strictly on Stripe (<span className="font-mono">checkout.stripe.com</span>) — never on our servers
                    </span>
                  </div>
                </div>

                {!isRealStripe && (
                  <div className="p-3 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 text-xs text-[var(--accent)]">
                    Demo mode is active locally because <code className="font-mono">STRIPE_SECRET_KEY</code> is not set in <code className="font-mono">backend/.env</code>. Production uses the live Stripe Hosted Checkout page.
                  </div>
                )}

                {checkoutError && (
                  <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-[var(--negative)]">
                    {checkoutError}
                  </div>
                )}

                {/* Primary Redirect CTA */}
                <button
                  type="button"
                  onClick={handleHostedCheckout}
                  disabled={redirecting}
                  className="w-full py-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold text-sm shadow-md active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  {redirecting ? (
                    <>
                      <StudioLoader compact label="Redirecting to Stripe" />
                      Redirecting to Stripe Checkout...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Subscribe {formattedPrice}/month via Stripe
                      <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                    </>
                  )}
                </button>

                <p className="text-[11px] text-center text-[var(--text-muted)] leading-relaxed">
                  You will be redirected to <span className="font-mono">checkout.stripe.com</span> to complete your{" "}
                  <strong className="text-[var(--text-main)]">{currency.toUpperCase()}</strong> monthly subscription for{" "}
                  <span className="font-mono">{user?.email}</span>.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function PaymentPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
      <Navbar />
      <Suspense fallback={<StudioLoader className="flex-1" label="Preparing Stripe Checkout" />}>
        <PaymentContent />
      </Suspense>
      <Footer />
    </div>
  );
}
