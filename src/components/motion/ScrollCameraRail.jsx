"use client";

import React from "react";
import { motion, useScroll, useSpring, useReducedMotion } from "motion/react";

/**
 * Global ultra-thin scroll camera focal progress rail pinned to the viewport top.
 * Provides subtle continuous camera scrub feedback across every route.
 */
export default function ScrollCameraRail() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <div
      className="fixed top-0 inset-x-0 z-[70] h-[2px] pointer-events-none bg-transparent"
      aria-hidden="true"
    >
      <motion.div
        className="h-full origin-left bg-[var(--accent)]"
        style={{ scaleX }}
      />
    </div>
  );
}
