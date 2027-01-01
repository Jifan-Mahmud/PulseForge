"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";
import { Video, Users, Activity, ShieldCheck, Layers, Minimize2 } from "lucide-react";

const PLATFORM_LAYERS = [
  {
    id: "01",
    label: "Live Video Studio",
    tag: "WebRTC · HD",
    metric: "1:1 + Group",
    detail: "Low-latency live workout sessions hosted directly inside the browser with coach audio and camera controls.",
    icon: Video,
  },
  {
    id: "02",
    label: "Coaching & Split",
    tag: "CSCS · Chat",
    metric: "Direct Access",
    detail: "Verified coaches assign custom training splits and answer form questions through real-time 1-on-1 messaging.",
    icon: Users,
  },
  {
    id: "03",
    label: "Nutrition & Tracking",
    tag: "Daily Log",
    metric: "Macros + H2O",
    detail: "Check off daily workouts, meal schedules, hydration targets, and weekly body composition graphs.",
    icon: Activity,
  },
  {
    id: "04",
    label: "Pass & Stripe Billing",
    tag: "USD · BDT",
    metric: "Hosted SSL",
    detail: "Recurring monthly access secured by Stripe Hosted Checkout with verified receipts and downloadable PDF invoices.",
    icon: ShieldCheck,
  },
];

function ExplodedLayerCard({
  layer,
  idx,
  total,
  spread,
  activeIdx,
  onSelect,
  prefersReduced,
}) {
  const Icon = layer.icon;
  const center = (total - 1) / 2;
  const offset = center - idx; // top layer positive Z, bottom negative Z

  const z = useTransform(spread, [0, 1], [offset * 14, offset * 68]);
  const isSelected = activeIdx === idx;
  const hasSelection = activeIdx !== null;
  const depthBlur = hasSelection && !isSelected ? "blur(1.8px)" : "blur(0px)";
  const depthOpacity = hasSelection && !isSelected ? 0.42 : 1;

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(isSelected ? null : idx)}
      style={{
        z: prefersReduced ? offset * 28 : z,
        transformStyle: "preserve-3d",
        filter: depthBlur,
        opacity: depthOpacity,
        willChange: "transform, filter, opacity",
      }}
      className={`exploded-plane absolute inset-x-0 mx-auto w-[92%] max-w-[420px] h-[156px] sm:h-[172px] rounded-xl border text-left p-5 sm:p-6 transition-[border-color,background-color,box-shadow] duration-300 cursor-pointer ${
        isSelected
          ? "bg-[var(--bg-surface)] border-[var(--accent)] shadow-[0_28px_60px_rgba(0,0,0,0.4)]"
          : "bg-[var(--bg-surface)]/95 border-[var(--border-strong)] hover:border-[var(--accent)]/60 shadow-[0_20px_44px_rgba(0,0,0,0.26)]"
      }`}
      aria-pressed={isSelected}
    >
      {/* Subtle architectural corner index */}
      <div className="h-full flex flex-col justify-between">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                isSelected
                  ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                  : "bg-[var(--bg-elevated)] border-[var(--border-main)] text-[var(--accent)]"
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.5} />
            </span>
            <div>
              <p className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums leading-none">
                Layer {layer.id} · {layer.tag}
              </p>
              <h3 className="text-sm sm:text-base font-medium text-[var(--text-main)] mt-1 leading-tight">
                {layer.label}
              </h3>
            </div>
          </div>

          <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums shrink-0">
            {layer.metric}
          </span>
        </div>

        {/* Minimal drafting hairline grid cue inside plane */}
        <div className="border-t border-[var(--border-main)] pt-3 flex items-center justify-between gap-4">
          <p className="text-[11px] text-[var(--text-muted)] line-clamp-1">
            {layer.detail}
          </p>
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              isSelected ? "bg-[var(--accent)]" : "bg-[var(--border-strong)]"
            }`}
          />
        </div>
      </div>
    </motion.button>
  );
}

export default function ExplodedView({
  indexLabel = "03 — System architecture",
  heading = "Exploded studio stack",
  subheading = "Scroll to separate the four interconnected layers behind every PulseForge session, or select any plane to rack-focus its details.",
  layers = PLATFORM_LAYERS,
  compact = false,
}) {
  const sectionRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(null);
  const [manualSpread, setManualSpread] = useState(null); // null = driven by scroll

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 85%", "end 25%"],
  });

  const scrollSpread = useTransform(scrollYProgress, [0.08, 0.52, 0.92], [0.15, 1, 0.85]);
  const smoothScrollSpread = useSpring(scrollSpread, {
    stiffness: 110,
    damping: 22,
    mass: 0.45,
  });

  const manualSpring = useSpring(manualSpread ?? 0.6, {
    stiffness: 130,
    damping: 22,
  });

  // Update spring when manual override changes
  React.useEffect(() => {
    if (manualSpread !== null) {
      manualSpring.set(manualSpread);
    }
  }, [manualSpread, manualSpring]);

  const effectiveSpread = manualSpread !== null ? manualSpring : smoothScrollSpread;
  const focusedLayer = activeIdx !== null ? layers[activeIdx] : null;

  return (
    <section
      ref={sectionRef}
      className={`${
        compact
          ? "py-14 border-t border-[var(--border-main)]"
          : "py-24 lg:py-32 bg-[var(--bg-deep)] border-t border-[var(--border-main)]"
      } overflow-x-clip`}
    >
      <div className={compact ? "space-y-10" : "max-w-[1440px] mx-auto px-6 lg:px-10"}>
        <div className={`grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center`}>
          {/* Left editorial column: Controls & layer ledger */}
          <div className={`${compact ? "lg:col-span-5" : "lg:col-span-5"} space-y-6`}>
            <div className="space-y-3">
              <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                {indexLabel}
              </p>
              <h2
                className={`scene-display text-[var(--text-main)] leading-[0.86] ${
                  compact ? "text-4xl sm:text-5xl" : "text-5xl sm:text-7xl"
                }`}
              >
                {heading}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-md leading-relaxed">
                {subheading}
              </p>
            </div>

            {/* Interactive Assembly / Explode Controls */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setManualSpread(manualSpread === 1 ? null : 1)}
                className={`h-9 px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border transition-colors ${
                  manualSpread === 1
                    ? "bg-[var(--text-main)] text-[var(--bg-main)] border-transparent"
                    : "border-[var(--border-strong)] text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
                }`}
              >
                <Layers className="w-3.5 h-3.5" strokeWidth={1.5} />
                Explode layers
              </button>
              <button
                type="button"
                onClick={() => setManualSpread(manualSpread === 0 ? null : 0)}
                className={`h-9 px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border transition-colors ${
                  manualSpread === 0
                    ? "bg-[var(--text-main)] text-[var(--bg-main)] border-transparent"
                    : "border-[var(--border-strong)] text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
                }`}
              >
                <Minimize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                Assemble
              </button>
              {manualSpread !== null && (
                <button
                  type="button"
                  onClick={() => setManualSpread(null)}
                  className="font-mono text-[11px] text-[var(--accent)] hover:underline px-2"
                >
                  Follow scroll
                </button>
              )}
            </div>

            {/* Precision scrub slider */}
            {!prefersReduced && (
              <div className="space-y-1.5 max-w-xs pt-1">
                <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-wider">
                  <span>Assembled</span>
                  <span>Exploded</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={manualSpread ?? 0.65}
                  onChange={(e) => setManualSpread(Number(e.target.value))}
                  aria-label="Adjust exploded view separation"
                  className="studio-range w-full"
                />
              </div>
            )}

            {/* Hairline Interactive Layer Selector */}
            <div className="border-t border-b border-[var(--border-main)] divide-y divide-[var(--border-main)]">
              {layers.map((layer, idx) => {
                const isActive = activeIdx === idx;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setActiveIdx(isActive ? null : idx)}
                    className="w-full py-3.5 flex items-start justify-between gap-4 text-left group transition-colors"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span
                        className={`font-mono text-xs tabular-nums pt-0.5 shrink-0 transition-colors ${
                          isActive ? "text-[var(--accent)]" : "text-[var(--text-muted)] group-hover:text-[var(--text-main)]"
                        }`}
                      >
                        {layer.id}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium transition-colors ${
                            isActive ? "text-[var(--accent)]" : "text-[var(--text-main)]"
                          }`}
                        >
                          {layer.label}
                        </p>
                        {isActive && (
                          <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                            {layer.detail}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums shrink-0 pt-0.5">
                      {layer.tag}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right column: Isometric 3D Exploded Architectural Stage */}
          <div className={`${compact ? "lg:col-span-7" : "lg:col-span-7"}`}>
            <div className="relative h-[420px] sm:h-[490px] w-full rounded-xl bg-[var(--bg-surface)]/40 border border-[var(--border-main)] flex items-center justify-center overflow-hidden">
              {/* Quiet drafting crosshair lines */}
              <div
                className="absolute inset-0 pointer-events-none opacity-45"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, var(--border-main) 1px, transparent 1px), linear-gradient(to bottom, var(--border-main) 1px, transparent 1px)",
                  backgroundSize: "48px 48px",
                }}
              />

              {/* Subtle status label */}
              <div className="absolute top-4 left-5 right-5 flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)] pointer-events-none z-10">
                <span>
                  {focusedLayer ? `Focus — Layer ${focusedLayer.id}` : "Isometric stack · 4 planes"}
                </span>
                <span className="tabular-nums">
                  {manualSpread === null ? "Scroll-linked" : `${Math.round(manualSpread * 100)}% split`}
                </span>
              </div>

              {/* 3D Exploded Isometric Plane Rig */}
              <div
                className="relative w-full h-[180px] flex items-center justify-center"
                style={{
                  perspective: "1350px",
                }}
              >
                <div
                  className="relative w-full h-full flex items-center justify-center"
                  style={{
                    transform: "rotateX(54deg) rotateZ(-26deg)",
                    transformStyle: "preserve-3d",
                  }}
                >
                  {layers.map((layer, idx) => (
                    <ExplodedLayerCard
                      key={layer.id}
                      layer={layer}
                      idx={idx}
                      total={layers.length}
                      spread={effectiveSpread}
                      activeIdx={activeIdx}
                      onSelect={setActiveIdx}
                      prefersReduced={prefersReduced}
                    />
                  ))}
                </div>
              </div>

              {/* Bottom caption */}
              <p className="absolute bottom-4 left-5 right-5 font-mono text-[11px] text-[var(--text-muted)] flex items-center justify-between pointer-events-none">
                <span>Click any plane to rack-focus</span>
                <span className="text-[var(--accent)]">
                  {focusedLayer ? focusedLayer.label : "Depth of field active"}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
