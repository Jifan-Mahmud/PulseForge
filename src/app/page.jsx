"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import FeaturedReviews from "@/components/FeaturedReviews";
import Footer from "@/components/Footer";
import { useApp } from "@/context/AppContext";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Activity,
} from "lucide-react";

const PILLARS = [
  {
    index: "01",
    title: "Certified master coaches",
    desc: "Every instructor holds verified CSCS, NASM, or ACE credentials with at least five years of floor coaching.",
  },
  {
    index: "02",
    title: "Heart-rate metrics sync",
    desc: "Monitor real-time intervals, anaerobic output, and recovery trends across booked studio and live sessions.",
  },
  {
    index: "03",
    title: "Sanitized 24/7 studio",
    desc: "Hospital-grade HEPA air filtration and dedicated recovery spaces kept clean and open around the clock.",
  },
  {
    index: "04",
    title: "Focused athlete network",
    desc: "Trade strength notes, nutrition breakdowns, and training feedback with coaches and members in the forum.",
  },
];

export default function HomePage() {
  const { BACKEND_URL } = useApp();
  const [featuredClasses, setFeaturedClasses] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(175);
  const [bmiResult, setBmiResult] = useState(null);

  useEffect(() => {
    fetch(`${BACKEND_URL}/api/classes/featured`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setFeaturedClasses(Array.isArray(data) ? data : []);
        setLoadingClasses(false);
      })
      .catch(() => setLoadingClasses(false));

    fetch(`${BACKEND_URL}/api/forum/recent`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setRecentPosts(Array.isArray(data) ? data : []);
        setLoadingPosts(false);
      })
      .catch(() => setLoadingPosts(false));
  }, [BACKEND_URL]);

  const calculateBMI = (e) => {
    e.preventDefault();
    const hMeters = height / 100;
    const bmi = Number((weight / (hMeters * hMeters)).toFixed(1));
    let category = "Optimal weight";
    let color = "text-[var(--positive)]";

    if (bmi < 18.5) {
      category = "Underweight";
      color = "text-[var(--text-secondary)]";
    } else if (bmi >= 25 && bmi < 30) {
      category = "Overweight";
      color = "text-[var(--accent)]";
    } else if (bmi >= 30) {
      category = "Obese";
      color = "text-[var(--negative)]";
    }

    setBmiResult({ bmi: bmi.toFixed(1), category, color });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
      {/* Transparent overlay header seamlessly merged into the full-bleed low-key hero */}
      <Navbar overlay />

      <main className="flex-1">
        {/* ============================================================
            1. FULL-BLEED LOW-KEY HERO WITH TYPE IN THE SCENE
            ============================================================ */}
        <section className="relative min-h-[700px] lg:h-[100svh] lg:max-h-[960px] w-full flex flex-col justify-between overflow-hidden bg-[#0d0d0e] text-[#f2ede4]">
          {/* Edge-to-edge low-key chiaroscuro studio photograph */}
          <img
            src="/images/hero-lowkey.jpg"
            alt="Solitary athlete resting chalked hands on a steel barbell under low-key tungsten light in a concrete studio"
            className="absolute inset-0 w-full h-full object-cover object-[72%_center] sm:object-[68%_center] select-none"
            fetchPriority="high"
          />

          {/* Seamless obsidian vignette & light-falloff layers */}
          <div className="absolute inset-0 hero-vignette pointer-events-none" />

          {/* Monumental atmospheric "Type in the Scene" behind subject depth */}
          <div
            className="absolute inset-x-0 top-[10%] sm:top-[11%] pointer-events-none select-none overflow-hidden px-4 sm:px-8"
            aria-hidden="true"
          >
            <p className="scene-display text-[clamp(5.2rem,20vw,19.5rem)] text-[#f2ede4]/[0.065] whitespace-nowrap leading-[0.8] tracking-[0.02em]">
              PulseForge
            </p>
          </div>

          {/* Foreground spacer for fixed overlay navbar */}
          <div className="h-16 shrink-0" />

          {/* Main editorial headline living inside the calm low-key left negative space */}
          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-8 sm:py-10 my-auto">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-3xl space-y-5"
            >
              <div className="flex items-center gap-3 font-mono text-xs text-[#f2ede4]/70 tabular-nums">
                <span className="w-8 h-px bg-[#e05a2b]" aria-hidden="true" />
                <span>01 — Strength & conditioning studio</span>
              </div>

              <h1 className="scene-display text-[clamp(4.4rem,10.5vw,9.8rem)] text-[#f2ede4] leading-[0.84] tracking-[0.005em]">
                Forge your
                <br />
                <span className="text-[#f2ede4]/90">strongest</span>{" "}
                <span className="text-[#e05a2b]">form</span>
              </h1>

              <p className="text-sm sm:text-base text-[#a8a29a] max-w-md leading-relaxed">
                Train with certified coaches across live video sessions, strength programming, nutrition tracking, and direct 1-on-1 coaching.
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <Link
                  href="/classes"
                  className="h-12 px-6 rounded-lg bg-[#f2ede4] text-[#0d0d0e] hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] text-sm font-medium inline-flex items-center gap-2"
                >
                  Explore classes
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>

                <Link
                  href="/trainers"
                  className="text-sm font-medium text-[#f2ede4]/85 hover:text-[#f2ede4] underline underline-offset-8 decoration-[#f2ede4]/30 hover:decoration-[#e05a2b] transition-colors inline-flex items-center gap-1.5"
                >
                  Meet the coaches
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Quiet anchored horizon telemetry strip */}
          <div className="relative z-10 w-full border-t border-[#f2ede4]/10 bg-[#0d0d0e]/50 backdrop-blur-[2px]">
            <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-8 sm:gap-14">
                <div>
                  <p className="font-mono text-xl sm:text-2xl font-medium text-[#f2ede4] tabular-nums">
                    50+
                  </p>
                  <p className="text-xs text-[#a8a29a]">Certified coaches</p>
                </div>
                <div>
                  <p className="font-mono text-xl sm:text-2xl font-medium text-[#f2ede4] tabular-nums">
                    1,200+
                  </p>
                  <p className="text-xs text-[#a8a29a]">Sessions booked</p>
                </div>
                <div>
                  <p className="font-mono text-xl sm:text-2xl font-medium text-[#e05a2b] tabular-nums">
                    99.8%
                  </p>
                  <p className="text-xs text-[#a8a29a]">Satisfaction</p>
                </div>
              </div>

              <a
                href="#featured-classes"
                className="font-mono text-xs text-[#a8a29a] hover:text-[#f2ede4] transition-colors inline-flex items-center gap-2 self-start sm:self-auto"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#e05a2b]" aria-hidden="true" />
                Scroll to schedule
              </a>
            </div>
          </div>
        </section>

        {/* ============================================================
            2. FEATURED CLASSES (Darkroom Photographic Plates)
            ============================================================ */}
        <section
          id="featured-classes"
          className="py-24 lg:py-32 bg-[var(--bg-main)] border-t border-[var(--border-main)]"
        >
          <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-[var(--border-main)]">
              <div className="space-y-3">
                <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  01 — Trending sessions
                </p>
                <h2 className="scene-display text-5xl sm:text-7xl text-[var(--text-main)]">
                  Featured classes
                </h2>
              </div>

              <Link
                href="/classes"
                className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] inline-flex items-center gap-1.5 transition-colors self-start md:self-end"
              >
                View all classes
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>

            {loadingClasses ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-10">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-[400px] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)]"
                  />
                ))}
              </div>
            ) : featuredClasses.length === 0 ? (
              <div className="mt-10 py-20 text-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] text-sm text-[var(--text-secondary)]">
                No featured classes available right now.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-10">
                {featuredClasses.slice(0, 6).map((item, idx) => (
                  <article
                    key={item._id}
                    className="group rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] hover:border-[var(--border-strong)] transition-colors flex flex-col overflow-hidden"
                  >
                    <div className="relative h-60 w-full overflow-hidden bg-[var(--bg-deep)]">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover brightness-[0.8] contrast-[1.08] group-hover:brightness-95 transition-[filter] duration-500"
                      />
                      <div className="absolute inset-0 plate-fade pointer-events-none" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[#f2ede4]">
                        <span className="font-mono text-[11px] tabular-nums opacity-85">
                          {String(idx + 1).padStart(2, "0")} / {item.category}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums opacity-85">
                          {item.bookingCount || 0} booked
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-3">
                        <h3 className="text-lg font-medium text-[var(--text-main)] line-clamp-1">
                          {item.name}
                        </h3>

                        <div className="flex items-center gap-2.5">
                          <img
                            src={
                              item.trainerImage ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                item.trainerName || "Trainer"
                              )}&background=1b1b1e&color=f2ede4`
                            }
                            alt={item.trainerName}
                            className="w-6 h-6 rounded-md object-cover grayscale"
                          />
                          <span className="text-xs text-[var(--text-secondary)]">
                            Coach {item.trainerName}
                          </span>
                        </div>

                        <div className="flex items-center gap-5 text-xs text-[var(--text-muted)] pt-1">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                            {item.duration || "60 mins"}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Activity className="w-3.5 h-3.5" strokeWidth={1.5} />
                            {item.difficulty || "All levels"}
                          </span>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[var(--border-main)] flex items-center justify-between">
                        <span className="font-mono text-lg font-medium text-[var(--text-main)] tabular-nums">
                          ${item.price}
                        </span>

                        <Link
                          href={`/classes/${item._id}`}
                          className="btn-studio-secondary h-9 px-3.5 text-xs inline-flex items-center gap-1.5"
                        >
                          Details
                          <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ============================================================
            3. LATEST FORUM ARTICLES (Editorial Journal Grid)
            ============================================================ */}
        <section className="py-24 lg:py-32 bg-[var(--bg-deep)] border-t border-[var(--border-main)]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-[var(--border-main)]">
              <div className="space-y-3">
                <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  02 — Athlete journal
                </p>
                <h2 className="scene-display text-5xl sm:text-7xl text-[var(--text-main)]">
                  Latest discussions
                </h2>
              </div>

              <Link
                href="/forum"
                className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] inline-flex items-center gap-1.5 transition-colors self-start md:self-end"
              >
                Open forum
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>

            {loadingPosts ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-10">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-80 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)]"
                  />
                ))}
              </div>
            ) : recentPosts.length === 0 ? (
              <div className="mt-10 py-16 text-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] text-sm text-[var(--text-secondary)]">
                No community posts published yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-10">
                {recentPosts.slice(0, 4).map((post, idx) => (
                  <article
                    key={post._id}
                    className="group rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] hover:border-[var(--border-strong)] transition-colors flex flex-col overflow-hidden"
                  >
                    <div className="relative h-48 w-full overflow-hidden bg-[var(--bg-deep)]">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover brightness-[0.8] contrast-[1.06] group-hover:brightness-95 transition-[filter] duration-500"
                      />
                      <div className="absolute inset-0 plate-fade pointer-events-none" />
                      <span className="absolute bottom-3 left-3 font-mono text-[11px] text-[#f2ede4]/85 tabular-nums">
                        {String(idx + 1).padStart(2, "0")} / {post.authorRole || "Coach"}
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-2">
                        <p className="text-xs text-[var(--text-muted)]">{post.authorName}</p>
                        <h3 className="text-sm font-medium text-[var(--text-main)] leading-snug line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] line-clamp-3 leading-relaxed">
                          {post.description}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[var(--border-main)] flex items-center justify-between">
                        <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                          {post.likes?.length || 0} likes
                        </span>
                        <Link
                          href={`/forum/${post._id}`}
                          className="text-xs font-medium text-[var(--text-main)] hover:text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
                        >
                          Read
                          <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ============================================================
            4. METHODOLOGY (Clean Editorial Hairline List)
            ============================================================ */}
        <section className="py-24 lg:py-32 bg-[var(--bg-main)] border-t border-[var(--border-main)]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-28">
                <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  03 — Methodology
                </p>
                <h2 className="scene-display text-5xl sm:text-7xl text-[var(--text-main)]">
                  Built for measurable output
                </h2>
                <p className="text-sm text-[var(--text-secondary)] max-w-sm leading-relaxed">
                  Structured programming, accredited coaching, and disciplined recovery spaces without noise.
                </p>
              </div>

              <div className="lg:col-span-7 divide-y divide-[var(--border-main)] border-y border-[var(--border-main)]">
                {PILLARS.map((item) => (
                  <div
                    key={item.index}
                    className="py-8 flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-10"
                  >
                    <span className="font-mono text-xs text-[var(--accent)] tabular-nums pt-1 shrink-0">
                      {item.index}
                    </span>
                    <div className="space-y-2">
                      <h3 className="text-lg font-medium text-[var(--text-main)]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-xl">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            5. BASELINE BMI CALCULATOR (Full-Bleed Low-Key Still Life Plate)
            ============================================================ */}
        <section className="relative overflow-hidden py-24 lg:py-32 bg-[#0d0d0e] text-[#f2ede4] border-t border-[var(--border-main)]">
          {/* Low-key tungsten still life seamlessly blended into the section */}
          <img
            src="/images/studio-plates.jpg"
            alt="Matte black cast-iron competition plates, steel barbell sleeve, and chalk bowl under tungsten light"
            className="absolute inset-0 w-full h-full object-cover object-[24%_center] opacity-85 select-none"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(90deg, rgba(13,13,14,0.82) 0%, rgba(13,13,14,0.48) 44%, rgba(13,13,14,0.78) 76%, rgba(13,13,14,0.94) 100%), linear-gradient(180deg, #0d0d0e 0%, rgba(13,13,14,0.16) 20%, rgba(13,13,14,0.22) 80%, #0d0d0e 100%)",
            }}
          />

          {/* Subtle scene typography anchored cleanly behind the right form margin */}
          <div
            className="absolute bottom-2 right-4 sm:right-10 pointer-events-none select-none overflow-hidden"
            aria-hidden="true"
          >
            <p className="scene-display text-[clamp(4.5rem,13vw,11rem)] text-[#f2ede4]/[0.055] leading-[0.8]">
              Baseline
            </p>
          </div>

          <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-5">
                <p className="font-mono text-xs text-[#a8a29a] tabular-nums">
                  04 — Assessment tool
                </p>
                <h2 className="scene-display text-5xl sm:text-7xl text-[#f2ede4]">
                  Know your baseline
                </h2>
                <p className="text-sm text-[#a8a29a] max-w-md leading-relaxed">
                  Calculate your Body Mass Index before selecting a hypertrophy, strength, or conditioning track.
                </p>

                <div className="space-y-2 pt-2 font-mono text-xs text-[#a8a29a] tabular-nums">
                  <p>Underweight — below 18.5</p>
                  <p className="text-[#f2ede4]">Optimal — 18.5 to 24.9</p>
                  <p>Overweight — 25.0 to 29.9</p>
                </div>
              </div>

              <div className="lg:col-span-5 lg:col-start-8">
                <form
                  onSubmit={calculateBMI}
                  className="p-8 rounded-xl bg-[var(--bg-surface)]/95 backdrop-blur-md border border-[var(--border-strong)] text-[var(--text-main)] space-y-5 shadow-xl"
                >
                  <h3 className="text-base font-medium text-[var(--text-main)]">
                    BMI calculator
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-[var(--text-secondary)] block">
                        Weight (kg)
                      </label>
                      <input
                        type="number"
                        min="30"
                        max="250"
                        value={weight}
                        onChange={(e) => setWeight(Number(e.target.value))}
                        className="w-full h-11 px-3.5 rounded-lg bg-[var(--bg-input)] border border-[var(--border-main)] text-[var(--text-main)] font-mono text-sm tabular-nums focus:outline-none focus:border-[var(--accent)] transition-colors"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-[var(--text-secondary)] block">
                        Height (cm)
                      </label>
                      <input
                        type="number"
                        min="100"
                        max="250"
                        value={height}
                        onChange={(e) => setHeight(Number(e.target.value))}
                        className="w-full h-11 px-3.5 rounded-lg bg-[var(--bg-input)] border border-[var(--border-main)] text-[var(--text-main)] font-mono text-sm tabular-nums focus:outline-none focus:border-[var(--accent)] transition-colors"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn-studio-primary w-full h-11 text-sm"
                  >
                    Calculate BMI
                  </button>

                  {bmiResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="pt-4 border-t border-[var(--border-main)] flex items-baseline justify-between"
                    >
                      <div>
                        <span className="text-xs text-[var(--text-muted)] block">Score</span>
                        <p className="font-mono text-3xl font-medium text-[var(--text-main)] tabular-nums">
                          {bmiResult.bmi}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-[var(--text-muted)] block">Classification</span>
                        <p className={`text-sm font-medium ${bmiResult.color}`}>
                          {bmiResult.category}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* Member reports / Reviews */}
        <FeaturedReviews />
      </main>

      <Footer />
    </div>
  );
}
