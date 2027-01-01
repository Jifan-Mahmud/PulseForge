"use client";

import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";

/**
 * ScrollCameraHero:
 * Cinema-style dolly camera + layered Depth of Field rack-focus hero stage.
 * - Background ghost typography drifts deeper with soft optical blur
 * - Photographic mid-plane pushes in (scale + translateY) and subtly pulls out of focus as user scrolls past
 * - Foreground focal headline remains razor-sharp in the focal plane
 */
export function ScrollCameraHero({
  imageSrc,
  imageAlt,
  ghostWord,
  className = "",
  imageClassName = "object-center",
  overlayClassName = "hero-vignette",
  ghostClassName = "top-[10%] sm:top-[11%]",
  children,
  footer = null,
}) {
  const containerRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  // Camera dolly & multi-plane parallax
  const imgScale = useTransform(smooth, [0, 1], [1, 1.14]);
  const imgY = useTransform(smooth, [0, 1], ["0%", "10%"]);
  const imgBlur = useTransform(smooth, [0, 0.45, 1], ["blur(0px)", "blur(1px)", "blur(6px)"]);

  const ghostY = useTransform(smooth, [0, 1], ["0px", "-56px"]);
  const ghostScale = useTransform(smooth, [0, 1], [1, 1.06]);
  const ghostBlur = useTransform(smooth, [0, 1], ["blur(2px)", "blur(7px)"]);

  const fgY = useTransform(smooth, [0, 1], ["0px", "-28px"]);
  const fgOpacity = useTransform(smooth, [0, 0.85, 1], [1, 0.45, 0.15]);

  return (
    <section
      ref={containerRef}
      className={`relative w-full flex flex-col justify-between overflow-hidden bg-[#0d0d0e] text-[#f2ede4] ${className}`}
    >
      {/* Mid-plane: Photograph driven by Scroll Camera + Depth of Field */}
      <motion.img
        src={imageSrc}
        alt={imageAlt}
        style={
          prefersReduced
            ? undefined
            : {
                scale: imgScale,
                y: imgY,
                filter: imgBlur,
                willChange: "transform, filter",
              }
        }
        className={`absolute inset-0 w-full h-full object-cover select-none ${imageClassName}`}
        fetchPriority="high"
      />

      {/* Low-key obsidian vignette */}
      <div className={`absolute inset-0 pointer-events-none ${overlayClassName}`} />

      {/* Far plane: Atmospheric Type-in-the-Scene watermark with deep optical blur */}
      {ghostWord && (
        <motion.div
          style={
            prefersReduced
              ? undefined
              : {
                  y: ghostY,
                  scale: ghostScale,
                  filter: ghostBlur,
                  willChange: "transform, filter",
                }
          }
          className={`absolute inset-x-0 pointer-events-none select-none overflow-hidden px-4 sm:px-8 ${ghostClassName}`}
          aria-hidden="true"
        >
          <p className="scene-display text-[clamp(5rem,19vw,18.5rem)] text-[#f2ede4]/[0.07] whitespace-nowrap leading-[0.8] tracking-[0.02em]">
            {ghostWord}
          </p>
        </motion.div>
      )}

      {/* Spacer for fixed overlay navbar */}
      <div className="h-16 shrink-0" />

      {/* Sharp focal plane: Main headline & controls */}
      <motion.div
        style={
          prefersReduced
            ? undefined
            : { y: fgY, opacity: fgOpacity, willChange: "transform, opacity" }
        }
        className="relative z-10 w-full my-auto"
      >
        {children}
      </motion.div>

      {/* Anchored bottom telemetry strip */}
      {footer && <div className="relative z-10 w-full">{footer}</div>}
    </section>
  );
}

/**
 * DepthSection:
 * Gentle scroll-linked rack-focus + camera dolly reveal for content sections.
 * Pulls smoothly from soft blur & slight depth into razor-sharp focus once visible.
 */
export function DepthSection({
  children,
  className = "",
  as = "div",
  delay = 0,
}) {
  const prefersReduced = useReducedMotion();
  const MotionTag = motion[as] || motion.div;

  if (prefersReduced) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionTag
      initial={{ opacity: 0.55, y: 18, scale: 0.992, filter: "blur(3px)" }}
      whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.42,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </MotionTag>
  );
}

/**
 * DepthPlateImage:
 * Scroll-linked camera parallax + subtle rack-focus for background photographic plates (e.g. Baseline BMI section).
 */
export function DepthPlateImage({
  src,
  alt,
  className = "object-center",
}) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.1, 1.04, 1.1]);
  const filter = useTransform(
    scrollYProgress,
    [0, 0.4, 0.6, 1],
    ["blur(4px)", "blur(0px)", "blur(0px)", "blur(4px)"]
  );

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden pointer-events-none">
      <motion.img
        src={src}
        alt={alt}
        style={
          prefersReduced
            ? undefined
            : { y, scale, filter, willChange: "transform, filter" }
        }
        className={`w-full h-full object-cover select-none ${className}`}
      />
    </div>
  );
}
