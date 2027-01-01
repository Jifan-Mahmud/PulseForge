"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import ClassReviews from "@/components/ClassReviews";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StudioLoader from "@/components/StudioLoader";
import { ScrollCameraHero, DepthSection } from "@/components/motion/ScrollCameraStage";
import ExplodedView from "@/components/motion/ExplodedView";
import { useApp } from "@/context/AppContext";
import toast from "react-hot-toast";
import {
  Clock,
  Activity,
  Calendar,
  Heart,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AlertCircle,
  Video,
  MessageSquare,
  Check,
  ShieldCheck,
} from "lucide-react";

export default function ClassDetailsPage({ params }) {
  const unwrappedParams = use(params);
  const classId = unwrappedParams.id;
  const router = useRouter();
  const { user, BACKEND_URL, apiFetch } = useApp();

  const [classData, setClassData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isBooked, setIsBooked] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  useEffect(() => {
    fetch(`${BACKEND_URL}/api/classes/${classId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Class not found");
        return res.json();
      })
      .then((data) => {
        setClassData(data);
        setLoading(false);
      })
      .catch(() => {
        toast.error("Could not load class details");
        setLoading(false);
      });
  }, [BACKEND_URL, classId]);

  useEffect(() => {
    if (user && classId) {
      apiFetch(`/api/bookings/check/${classId}`)
        .then((res) => (res.ok ? res.json() : { booked: false }))
        .then((data) => setIsBooked(Boolean(data.booked)))
        .catch(() => {});

      apiFetch(`/api/favorites/check/${classId}`)
        .then((res) => (res.ok ? res.json() : { isFavorite: false }))
        .then((data) => setIsFavorite(Boolean(data.isFavorite)))
        .catch(() => {});
    }
  }, [user, classId, apiFetch]);

  const handleBookNow = () => {
    if (!user) {
      toast.error("Please login to subscribe to a class");
      router.push(`/login?redirect=/classes/${classId}`);
      return;
    }

    if (isBooked) {
      toast.error("You are already enrolled in this class");
      return;
    }

    router.push(`/payment?classId=${classId}`);
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      toast.error("Please login to save favorites");
      router.push(`/login?redirect=/classes/${classId}`);
      return;
    }

    setFavLoading(true);
    try {
      if (isFavorite) {
        const res = await apiFetch(`/api/favorites/${classId}`, {
          method: "DELETE",
        });
        if (res.ok) {
          setIsFavorite(false);
          toast.success("Removed from favorites");
        } else {
          toast.error("Failed to remove favorite");
        }
      } else {
        const res = await apiFetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ classId }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          setIsFavorite(true);
          toast.success("Saved to your favorites");
        } else {
          toast.error(data.message || "Failed to save favorite");
        }
      }
    } catch {
      toast.error("Error updating favorite");
    } finally {
      setFavLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
        <Navbar />
        <StudioLoader className="flex-1" label="Loading session" />
        <Footer />
      </div>
    );
  }

  if (!classData) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center py-24 px-6 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-[var(--negative)]" strokeWidth={1.5} />
          <h1 className="scene-display text-5xl text-[var(--text-main)]">
            Class not found
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-sm">
            This training session may have been removed or is awaiting approval.
          </p>
          <Link href="/classes" className="btn-studio-primary h-11 px-6 text-sm inline-flex items-center gap-2 mt-2">
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            Back to all classes
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const usdPrice = Math.max(0.5, Number(classData.price || 0));

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
      <Navbar overlay />

      <main className="flex-1">
        {/* ============================================================
            FULL-BLEED LOW-KEY SESSION HERO WITH SCROLL CAMERA + DEPTH OF FIELD
            ============================================================ */}
        <ScrollCameraHero
          imageSrc={classData.image || "/images/studio-plates.jpg"}
          imageAlt={classData.name}
          ghostWord={classData.category || "Session"}
          className="min-h-[500px] lg:h-[66svh] lg:max-h-[620px]"
          ghostClassName="top-[18%]"
          footer={
            <div className="w-full border-t border-[#f2ede4]/12 bg-[#0d0d0e]/55 backdrop-blur-[2px]">
              <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-4 grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div>
                  <p className="font-mono text-lg sm:text-xl font-medium text-[#f2ede4] tabular-nums">
                    ${usdPrice.toFixed(2)}
                    <span className="text-xs text-[#a8a29a] font-normal"> / mo</span>
                  </p>
                  <p className="text-xs text-[#a8a29a]">Monthly track</p>
                </div>
                <div>
                  <p className="font-mono text-lg sm:text-xl font-medium text-[#f2ede4] tabular-nums">
                    {classData.duration || "60 mins"}
                  </p>
                  <p className="text-xs text-[#a8a29a]">Session length</p>
                </div>
                <div>
                  <p className="font-mono text-lg sm:text-xl font-medium text-[#f2ede4]">
                    {classData.difficulty || "All levels"}
                  </p>
                  <p className="text-xs text-[#a8a29a]">Intensity tier</p>
                </div>
                <div>
                  <p className="font-mono text-lg sm:text-xl font-medium text-[#f2ede4] tabular-nums">
                    {classData.bookingCount || 0}
                  </p>
                  <p className="text-xs text-[#a8a29a]">Enrolled members</p>
                </div>
              </div>
            </div>
          }
        >
          <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-10 space-y-5">
            <Link
              href="/classes"
              className="inline-flex items-center gap-2 font-mono text-xs text-[#f2ede4]/70 hover:text-[#f2ede4] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
              All classes
            </Link>

            <div className="flex items-center gap-3 font-mono text-xs text-[#f2ede4]/70">
              <span className="w-8 h-px bg-[#e05a2b]" aria-hidden="true" />
              <span>01 — {classData.category || "Training session"}</span>
            </div>

            <h1 className="scene-display text-[clamp(3.6rem,8.5vw,7.6rem)] text-[#f2ede4] leading-[0.86] max-w-4xl">
              {classData.name}
            </h1>

            <p className="text-sm sm:text-base text-[#a8a29a] max-w-xl leading-relaxed">
              Coached by <span className="text-[#f2ede4]">{classData.trainerName}</span> — live studio sessions, structured progression, and direct coach feedback.
            </p>
          </div>
        </ScrollCameraHero>

        {/* ============================================================
            EDITORIAL 12-COLUMN SESSION LEDGER
            ============================================================ */}
        <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left 7 columns: open hairline-structured narrative */}
            <div className="lg:col-span-7 space-y-14">
              {/* 01 — Overview */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <p className="font-mono text-xs text-[var(--text-muted)]">
                    01 — Session overview
                  </p>
                  <h2 className="scene-display text-4xl sm:text-5xl text-[var(--text-main)]">
                    About the track
                  </h2>
                </div>

                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed whitespace-pre-line max-w-2xl">
                  {classData.description ||
                    "Structured coaching built around disciplined movement mechanics, progressive overload, and conditioning blocks tailored for measurable athletic improvement."}
                </p>

                {/* Crisp hairline metadata table */}
                <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-b border-[var(--border-main)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-main)]">
                  <div className="py-5 sm:pr-6 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono">
                      <Clock className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} />
                      Duration
                    </div>
                    <p className="text-sm font-medium text-[var(--text-main)] tabular-nums">
                      {classData.duration || "60 mins"}
                    </p>
                  </div>

                  <div className="py-5 sm:px-6 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono">
                      <Activity className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} />
                      Difficulty
                    </div>
                    <p className="text-sm font-medium text-[var(--text-main)]">
                      {classData.difficulty || "All Levels"}
                    </p>
                  </div>

                  <div className="py-5 sm:pl-6 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono">
                      <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} />
                      Schedule
                    </div>
                    <p className="text-sm font-medium text-[var(--text-main)]">
                      {classData.schedule || "Mon, Wed, Fri"}
                    </p>
                  </div>
                </div>
              </div>

              {/* 02 — Lead instructor */}
              <div className="space-y-5">
                <p className="font-mono text-xs text-[var(--text-muted)]">
                  02 — Lead instructor
                </p>

                <div className="border-t border-b border-[var(--border-main)] py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="flex items-center gap-5">
                    <img
                      src={
                        classData.trainerImage ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          classData.trainerName || "Coach"
                        )}&background=1b1b1e&color=f2ede4`
                      }
                      alt={classData.trainerName}
                      className="w-16 h-16 rounded-lg object-cover border border-[var(--border-main)] shrink-0"
                    />
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[var(--accent)] font-mono">
                        <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
                        Verified coach
                      </div>
                      <h3 className="scene-display text-3xl text-[var(--text-main)] leading-none">
                        {classData.trainerName}
                      </h3>
                      <p className="text-xs font-mono text-[var(--text-muted)] truncate">
                        {classData.trainerEmail}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/dashboard/chat?email=${encodeURIComponent(classData.trainerEmail)}&name=${encodeURIComponent(classData.trainerName)}`}
                    className="btn-studio-secondary h-10 px-4 text-xs inline-flex items-center justify-center gap-2 shrink-0"
                  >
                    <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Message coach
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60" strokeWidth={1.5} />
                  </Link>
                </div>
              </div>

              {/* 03 — Exploded session stack */}
              <DepthSection>
                <ExplodedView
                  compact
                  indexLabel="03 — Session stack"
                  heading="Inside this track"
                  subheading="Scroll or click any plane to inspect what comes with your monthly subscription."
                  layers={[
                    {
                      id: "01",
                      label: "Live Workout Stream",
                      tag: "WebRTC · HD",
                      metric: classData.duration || "60 mins",
                      detail: `Join ${classData.name} live with video and mic controls right in your browser.`,
                      icon: Video,
                    },
                    {
                      id: "02",
                      label: `Coach ${classData.trainerName}`,
                      tag: "1-on-1 Chat",
                      metric: "Verified",
                      detail: "Ask form cues, scheduling questions, and programming tweaks directly.",
                      icon: MessageSquare,
                    },
                    {
                      id: "03",
                      label: "Structured Protocol",
                      tag: classData.category || "Training",
                      metric: classData.difficulty || "All levels",
                      detail: `Scheduled on ${classData.schedule || "weekly slots"} with progressive overload tracking.`,
                      icon: Activity,
                    },
                    {
                      id: "04",
                      label: "Stripe Subscription",
                      tag: "USD · BDT",
                      metric: `$${usdPrice.toFixed(2)}/mo`,
                      detail: "Official Stripe Hosted Checkout with verified monthly pass and PDF receipt.",
                      icon: ShieldCheck,
                    },
                  ]}
                />
              </DepthSection>

              {/* 04 — Athlete reviews */}
              <DepthSection>
                <ClassReviews
                  classId={classId}
                  className={classData?.title || classData?.name}
                  trainerName={classData?.trainerName}
                />
              </DepthSection>
            </div>

            {/* Right 5 columns: Calm matte sticky subscription ledger */}
            <aside className="lg:col-span-5">
              <div className="lg:sticky lg:top-24 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-main)] p-7 sm:p-8 space-y-6">
                <div className="space-y-1.5 border-b border-[var(--border-main)] pb-6">
                  <p className="font-mono text-xs text-[var(--accent)]">
                    Monthly subscription
                  </p>
                  <h2 className="scene-display text-4xl sm:text-5xl text-[var(--text-main)] leading-[0.88]">
                    {classData.name}
                  </h2>
                </div>

                {/* Price readout */}
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">Starting rate</p>
                    <p className="font-mono text-3xl sm:text-4xl font-medium text-[var(--text-main)] tabular-nums mt-0.5">
                      ${usdPrice.toFixed(2)}
                      <span className="text-xs text-[var(--text-muted)] font-normal ml-1.5">
                        / month
                      </span>
                    </p>
                  </div>
                  <p className="font-mono text-[11px] text-[var(--text-muted)] text-right">
                    USD &amp; BDT
                    <br />
                    via Stripe
                  </p>
                </div>

                {/* Inclusion ledger */}
                <ul className="border-t border-b border-[var(--border-main)] divide-y divide-[var(--border-main)] text-xs text-[var(--text-secondary)]">
                  <li className="py-3 flex items-center gap-3">
                    <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" strokeWidth={1.75} />
                    <span>Live WebRTC workout studio access included</span>
                  </li>
                  <li className="py-3 flex items-center gap-3">
                    <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" strokeWidth={1.75} />
                    <span>Direct 1-on-1 messaging with Coach {classData.trainerName}</span>
                  </li>
                  <li className="py-3 flex items-center gap-3">
                    <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" strokeWidth={1.75} />
                    <span>Official Stripe-hosted checkout — cancel anytime</span>
                  </li>
                  <li className="py-3 flex items-center gap-3">
                    <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" strokeWidth={1.75} />
                    <span>Branded PDF receipt generated immediately</span>
                  </li>
                </ul>

                {/* Primary & secondary actions */}
                <div className="space-y-3">
                  <button
                    onClick={handleBookNow}
                    disabled={isBooked}
                    className={`w-full h-12 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                      isBooked
                        ? "bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border-main)] cursor-not-allowed"
                        : "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white"
                    }`}
                  >
                    {isBooked ? (
                      "Subscription active"
                    ) : (
                      <>
                        Subscribe &amp; checkout
                        <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                      </>
                    )}
                  </button>

                  {isBooked && (
                    <Link
                      href={`/live-class/${classId}`}
                      className="btn-studio-primary w-full h-11 text-xs inline-flex items-center justify-center gap-2"
                    >
                      <Video className="w-4 h-4" strokeWidth={1.5} />
                      Join live workout studio
                    </Link>
                  )}

                  <button
                    onClick={handleToggleFavorite}
                    disabled={favLoading}
                    className={`w-full h-11 rounded-lg text-xs font-medium border flex items-center justify-center gap-2 transition-colors ${
                      isFavorite
                        ? "border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
                    }`}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${isFavorite ? "fill-[var(--accent)]" : ""}`}
                      strokeWidth={1.5}
                    />
                    {isFavorite ? "Saved in favorites" : "Save to favorites"}
                  </button>
                </div>

                {!user && (
                  <p className="text-[11px] font-mono text-center text-[var(--text-muted)]">
                    Sign in required to subscribe.{" "}
                    <Link
                      href={`/login?redirect=/classes/${classId}`}
                      className="text-[var(--text-main)] underline underline-offset-4 hover:text-[var(--accent)]"
                    >
                      Log in
                    </Link>
                  </p>
                )}
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
