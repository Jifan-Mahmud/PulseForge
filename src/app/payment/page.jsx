"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StudioLoader from "@/components/StudioLoader";
import { useApp } from "@/context/AppContext";
import toast from "react-hot-toast";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Sparkles,
  Zap,
} from "lucide-react";

function getCardElementOptions(isDark) {
  return {
    style: {
      base: {
        color: isDark ? "#f2ede4" : "#141210",
        fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
        fontSmoothing: "antialiased",
        fontSize: "15px",
        "::placeholder": {
          color: isDark ? "#8c867e" : "#5c554c",
        },
        iconColor: isDark ? "#e05a2b" : "#c2441b",
      },
      invalid: {
        color: isDark ? "#e5484d" : "#b91c1c",
        iconColor: isDark ? "#e5484d" : "#b91c1c",
      },
    },
    hidePostalCode: true,
  };
}

// Official Stripe Elements Card Form (Runs against live Stripe API)
function RealStripeCardForm({
  classData,
  clientSecret,
  user,
  theme,
  apiFetch,
  onSuccess,
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [cardName, setCardName] = useState(user?.name || "");
  const [processing, setProcessing] = useState(false);
  const [cardError, setCardError] = useState(null);
  const [cardComplete, setCardComplete] = useState(false);
  const cardOptions = useMemo(
    () => getCardElementOptions(theme === "dark"),
    [theme]
  );

  const handlePay = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) return;

    setProcessing(true);
    setCardError(null);
    const toastId = toast.loading("Authorizing payment with Stripe...");

    try {
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: cardName,
            email: user?.email,
          },
        },
      });

      if (result.error) {
        toast.dismiss(toastId);
        setCardError(result.error.message);
        toast.error(result.error.message || "Payment declined");
        setProcessing(false);
        return;
      }

      if (
        result.paymentIntent &&
        result.paymentIntent.status === "succeeded"
      ) {
        // Record booking in backend
        const bookingRes = await apiFetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            classId: classData._id,
            transactionId: result.paymentIntent.id,
          }),
        });

        const bookingData = await bookingRes.json();
        if (!bookingRes.ok) {
          toast.dismiss(toastId);
          toast.error(bookingData.message || "Booking registration failed");
          setProcessing(false);
          return;
        }

        toast.dismiss(toastId);
        toast.success("Payment confirmed! Class booked successfully.");
        onSuccess();
      }
    } catch (err) {
      toast.dismiss(toastId);
      toast.error(err.message || "Payment error");
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handlePay} className="space-y-5">
      {/* Test Card Quick Info Badge */}
      <div className="p-3 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-[var(--accent)]">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
          <strong>Stripe Live Gateway Active</strong>
        </div>
        <div className="text-[11px] text-[var(--text-secondary)] flex items-center gap-2">
          <span>Test Card: <code className="bg-[var(--bg-elevated)] px-1.5 py-0.5 rounded text-[var(--accent)] font-mono border border-[var(--border-main)]">4242 4242 4242 4242</code></span>
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1.5">
          Cardholder Full Name
        </label>
        <input
          type="text"
          value={cardName}
          onChange={(e) => setCardName(e.target.value)}
          placeholder="e.g. Alex Morgan"
          className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] text-sm shadow-sm"
          required
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1.5">
          Card Information (Stripe Secure Elements)
        </label>
        <div className="p-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus-within:border-[var(--accent)] transition-colors shadow-sm">
          <CardElement
            options={cardOptions}
            onChange={(e) => {
              setCardComplete(e.complete);
              if (e.error) setCardError(e.error.message);
              else setCardError(null);
            }}
          />
        </div>
        {cardError && (
          <p className="text-xs text-[var(--negative)] mt-1.5 flex items-center gap-1">
            <span>!</span> {cardError}
          </p>
        )}
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={!stripe || processing || !cardComplete}
          className="w-full py-4 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold text-sm shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
        >
          {processing ? (
            <>
              <StudioLoader compact label="Authorizing payment" />
              Authorizing Payment...
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              Pay ${classData?.price} & Confirm Booking
            </>
          )}
        </button>
      </div>
    </form>
  );
}

// Interactive Stripe Sandbox Form (Fallback when keys are loading or mock)
function SandboxStripeForm({
  classData,
  user,
  apiFetch,
  onSuccess,
}) {
  const [cardName, setCardName] = useState(user?.name || "");
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvc, setCardCvc] = useState("888");
  const [processing, setProcessing] = useState(false);

  const fillTestCard = () => {
    setCardNumber("4242 4242 4242 4242");
    setCardExpiry("12/28");
    setCardCvc("888");
    toast.success("Standard Stripe test card auto-filled!");
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setProcessing(true);
    const toastId = toast.loading("Processing secure payment transaction...");

    try {
      await new Promise((r) => setTimeout(r, 1000));
      const transactionId = `tx_stripe_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

      const bookingRes = await apiFetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId: classData._id,
          transactionId,
        }),
      });

      const bookingData = await bookingRes.json();
      if (!bookingRes.ok) {
        toast.dismiss(toastId);
        toast.error(bookingData.message || "Booking failed");
        setProcessing(false);
        return;
      }

      toast.dismiss(toastId);
      toast.success("Payment completed! Class successfully booked.");
      onSuccess();
    } catch (err) {
      toast.dismiss(toastId);
      toast.error("Payment network error");
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handlePay} className="space-y-4">
      <div className="p-3 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span className="text-xs text-[var(--accent)]">
            <strong>Stripe Test Mode</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={fillTestCard}
          className="text-xs font-bold text-[var(--accent)] hover:opacity-80 underline"
        >
          Fill Test Card
        </button>
      </div>

      <div>
        <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1.5">
          Cardholder Full Name
        </label>
        <input
          type="text"
          value={cardName}
          onChange={(e) => setCardName(e.target.value)}
          placeholder="e.g. Alex Morgan"
          className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] text-sm shadow-sm"
          required
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1.5">
          Card Number
        </label>
        <div className="relative">
          <input
            type="text"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
            placeholder="4242 4242 4242 4242"
            maxLength={19}
            className="w-full px-4 py-2.5 pl-10 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] text-sm font-mono shadow-sm"
            required
          />
          <CreditCard className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1.5">
            Expiration Date
          </label>
          <input
            type="text"
            value={cardExpiry}
            onChange={(e) => setCardExpiry(e.target.value)}
            placeholder="MM/YY"
            maxLength={5}
            className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] text-sm font-mono text-center shadow-sm"
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1.5">
            CVC / CVV
          </label>
          <div className="relative">
            <input
              type="text"
              value={cardCvc}
              onChange={(e) => setCardCvc(e.target.value)}
              placeholder="CVC"
              maxLength={4}
              className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] text-sm font-mono text-center shadow-sm"
              required
            />
            <Lock className="w-3.5 h-3.5 text-[var(--text-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={processing}
          className="w-full py-4 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold text-sm shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
        >
          {processing ? (
            <>
              <StudioLoader compact label="Authorizing payment" />
              Authorizing Payment...
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              Pay ${classData?.price} & Confirm Booking
            </>
          )}
        </button>
      </div>
    </form>
  );
}

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const classId = searchParams.get("classId");
  const { user, loading: authLoading, theme, BACKEND_URL, apiFetch } = useApp();

  const [classData, setClassData] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);
  const [isRealStripe, setIsRealStripe] = useState(false);
  const [stripePromise, setStripePromise] = useState(null);
  const [alreadyBooked, setAlreadyBooked] = useState(false);
  const [loading, setLoading] = useState(true);

  // Initialize Stripe Promise dynamically from .env or backend config
  useEffect(() => {
    let pubKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
    if (pubKey && pubKey.startsWith("pk_") && !pubKey.includes("Mock")) {
      setStripePromise(loadStripe(pubKey));
    } else {
      fetch(`${BACKEND_URL}/api/stripe/config`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (
            data?.publishableKey &&
            data.publishableKey.startsWith("pk_") &&
            !data.publishableKey.includes("Mock")
          ) {
            setStripePromise(loadStripe(data.publishableKey));
          }
        })
        .catch(() => {});
    }
  }, [BACKEND_URL]);

  useEffect(() => {
    if (!authLoading && !user) {
      toast.error("Please login to proceed with checkout");
      router.push(`/login?redirect=/payment?classId=${classId}`);
      return;
    }

    if (!classId) {
      toast.error("No class selected for payment");
      router.push("/classes");
      return;
    }

    // 1. Fetch class details
    fetch(`${BACKEND_URL}/api/classes/${classId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Class not found");
        return res.json();
      })
      .then((data) => {
        setClassData(data);
        return data;
      })
      .then(async (cls) => {
        // 2. Initialize Payment Intent
        if (user) {
          try {
            const intentRes = await apiFetch("/api/create-payment-intent", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ classId: cls._id }),
            });
            const intentData = await intentRes.json();
            if (intentRes.ok) {
              setClientSecret(intentData.clientSecret);
              setIsRealStripe(Boolean(intentData.isRealStripe));
            } else {
              if (intentData.message?.toLowerCase().includes("already booked")) {
                setAlreadyBooked(true);
              }
            }
          } catch (e) {
            console.warn("Payment intent initialization:", e);
          }
        }
        setLoading(false);
      })
      .catch(() => {
        toast.error("Failed to load class information");
        router.push("/classes");
      });
  }, [authLoading, user, classId, BACKEND_URL, apiFetch, router]);

  if (loading || authLoading) {
    return <StudioLoader className="flex-1" label="Preparing checkout" />;
  }

  const useLiveElements = Boolean(stripePromise && isRealStripe && clientSecret);

  return (
    <main className="flex-1 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href={`/classes/${classId}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> Cancel & Return to Class Details
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left Column: Order Summary */}
          <div className="md:col-span-5 p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-sm dark:shadow-xl space-y-6">
            <div>
              <span className="text-[10px] uppercase font-bold text-[var(--accent)] tracking-wider">
                Order Summary
              </span>
              <h2 className="text-xl font-black text-[var(--text-main)] mt-1">
                {classData?.name}
              </h2>
            </div>

            <div className="relative h-44 rounded-2xl overflow-hidden border border-[var(--border-main)]">
              <img
                src={classData?.image}
                alt={classData?.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--bg-surface)]/92 text-[var(--accent)] border border-[var(--border-main)] shadow-sm">
                {classData?.category}
              </span>
            </div>

            <div className="space-y-2 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center justify-between py-1 border-b border-[var(--border-main)]">
                <span className="text-[var(--text-muted)]">Master Trainer</span>
                <span className="font-semibold text-[var(--text-main)]">
                  {classData?.trainerName}
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-[var(--border-main)]">
                <span className="text-[var(--text-muted)]">Duration</span>
                <span className="font-semibold text-[var(--text-main)]">
                  {classData?.duration}
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-[var(--border-main)]">
                <span className="text-[var(--text-muted)]">Schedule</span>
                <span className="font-semibold text-[var(--text-main)]">
                  {classData?.schedule}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-main)] flex items-baseline justify-between">
              <span className="text-sm font-semibold text-[var(--text-main)]">Total Due</span>
              <span className="text-3xl font-black text-[var(--accent)] tabular-nums">
                ${classData?.price}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 text-xs text-[var(--accent)] flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Full locker amenities & sports recovery included.</span>
            </div>
          </div>

          {/* Right Column: Stripe Checkout Card Form */}
          <div className="md:col-span-7 p-8 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-lg dark:shadow-2xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-black text-[var(--text-main)] flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[var(--accent)]" />
                  Stripe Payment
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Secure 256-bit SSL encrypted checkout
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1 rounded-full border border-[var(--accent)]/25 font-semibold">
                <ShieldCheck className="w-4 h-4" /> PCI-DSS Compliant
              </div>
            </div>

            {/* Already Booked Status vs Real Stripe Elements Form vs Sandbox Form */}
            {alreadyBooked ? (
              <div className="p-8 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[var(--accent)]/20 text-[var(--accent)] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-xl font-black text-[var(--text-main)]">Class Already Booked!</h4>
                  <p className="text-xs text-[var(--text-secondary)] mt-1.5 max-w-sm mx-auto">
                    You have already successfully paid and enrolled in this session. Your spot is secured.
                  </p>
                </div>
                <div className="pt-3 flex flex-col sm:flex-row gap-3 justify-center">
                  <Link
                    href="/dashboard/booked-classes"
                    className="py-3 px-6 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold text-xs active:scale-95 transition-all"
                  >
                    View in Booked Classes
                  </Link>
                  <Link
                    href="/classes"
                    className="py-3 px-6 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-main)] text-[var(--text-main)] font-bold text-xs hover:border-[var(--border-strong)] transition-all"
                  >
                    Browse Other Classes
                  </Link>
                </div>
              </div>
            ) : useLiveElements ? (
              <Elements
                stripe={stripePromise}
                options={{ clientSecret }}
              >
                <RealStripeCardForm
                  classData={classData}
                  clientSecret={clientSecret}
                  user={user}
                  theme={theme}
                  apiFetch={apiFetch}
                  onSuccess={() => router.push("/dashboard/booked-classes")}
                />
              </Elements>
            ) : (
              <SandboxStripeForm
                classData={classData}
                user={user}
                apiFetch={apiFetch}
                onSuccess={() => router.push("/dashboard/booked-classes")}
              />
            )}

            <div className="pt-2 border-t border-[var(--border-main)] space-y-2">
              <p className="text-[11px] text-center text-[var(--text-muted)] flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent)]" />
                Payments are securely processed via Stripe. Instant digital receipt generated.
              </p>
            </div>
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
      <Suspense fallback={<StudioLoader className="flex-1" label="Preparing checkout" />}>
        <PaymentContent />
      </Suspense>
      <Footer />
    </div>
  );
}
