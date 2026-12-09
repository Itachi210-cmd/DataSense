"use client";

import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface HeroAnimationProps {
  children: React.ReactNode;
}

/**
 * Scroll-driven hero animation for the DataSense landing page.
 *
 * Architecture:
 *   - A 200vh "scroll runway" section with a sticky inner viewport
 *     displays "DATASENSE" text that animates on scroll.
 *   - Children are rendered AFTER the scroll runway section, so they
 *     appear naturally as the user scrolls past the animation.
 *   - The sticky viewport contains ONLY the animation — not the page content.
 *
 * Animation:
 *   - "D" scales 1→18× and fades to 6% opacity (giant watermark)
 *   - "ATASENSE" fades out quickly (by 15% scroll)
 *   - The giant "D" persists as a fixed watermark behind children content
 *
 * Performance: Only animates `transform` and `opacity` (GPU-composited).
 * Accessibility: Skipped entirely when `prefers-reduced-motion: reduce` is active.
 *
 * CRITICAL: All motion.* elements use `transition: "none"` in their style prop.
 * This prevents Tailwind v4's base `transition-property: all` from causing Framer
 * Motion to defer style updates through CSS transitions instead of applying them
 * synchronously on each scroll frame. Without this, the animation feels "pre-timed"
 * rather than directly tracking scroll position.
 */
export default function HeroAnimation({ children }: HeroAnimationProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // ── "D" transforms ──
  // All output ranges use NUMERIC values (px) — no string units.
  // String values ("0vh", "-10vh") force Framer Motion through a slower
  // parse→interpolate→serialize path that can cause micro-stutters.
  const dScale = useTransform(scrollYProgress, [0, 0.7], [1, 18]);
  const dOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0.06]);
  const dY = useTransform(scrollYProgress, [0, 0.7], [0, -80]); // px, not vh

  // ── "ATASENSE" transforms — fades out fast (done by 15% scroll) ──
  const restOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const restX = useTransform(scrollYProgress, [0, 0.15], [0, 60]);


  // ── Reduced motion: skip animation, render children directly ──
  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Scroll runway — 200vh creates the scroll distance for the animation */}
      <section
        ref={containerRef}
        className="relative"
        style={{ height: "200vh" }}
      >
        {/* Sticky viewport — pinned while scrolling through the runway.
            Contains ONLY the animation text, NOT the page content. */}
        <div
          className="sticky top-0 w-full overflow-hidden flex items-center justify-center"
          style={{ height: "100vh", zIndex: 1 }}
        >
          {/* ── DATASENSE text ── */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
            aria-hidden="true"
          >
            {/* The "D" — scales up dramatically as scroll progresses */}
            <motion.span
              className="hero-letter-d inline-block text-foreground"
              style={{
                scale: dScale,
                opacity: dOpacity,
                y: dY,
                transformOrigin: "center center",
                fontSize: "clamp(3rem, 12vw, 10rem)",
                fontWeight: 900,
                letterSpacing: "-0.04em",
                lineHeight: 1,
                transition: "none", // ← Prevents Tailwind's transition-property:all from interfering
              }}
            >
              D
            </motion.span>

            {/* The "ATASENSE" — fades out quickly */}
            <motion.span
              className="inline-block text-foreground"
              style={{
                opacity: restOpacity,
                x: restX,
                transformOrigin: "left center",
                fontSize: "clamp(3rem, 12vw, 10rem)",
                fontWeight: 900,
                letterSpacing: "-0.04em",
                lineHeight: 1,
                transition: "none", // ← Same fix
              }}
            >
              ATASENSE
            </motion.span>
          </div>
        </div>
      </section>

      {/* ── Page content renders AFTER the scroll runway ──
          Children flow naturally in the document after the animation section. */}
      <div className="relative" style={{ zIndex: 2 }}>
        {children}
      </div>
    </>
  );
}
