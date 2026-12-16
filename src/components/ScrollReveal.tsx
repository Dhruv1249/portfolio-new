"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { usePortfolio } from "@/context/PortfolioContext";

/**
 * Unmistakable scroll-up reveal + subtle scale pop on viewport entry.
 * Forces instant full visibility while Portal Menu preview is open so no cards vanish.
 */
export function ScrollFadeText({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { menuOpen } = usePortfolio();

  if (menuOpen) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some", margin: "0px 0px 40px 0px" }}
      transition={{
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{ transformOrigin: "left center" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Directional architectural clip-path wipe + scroll-up pop for cards & surfaces.
 */
export function MaskedReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { menuOpen } = usePortfolio();

  if (menuOpen) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{
        opacity: 0.01,
        y: 36,
        scale: 0.97,
        clipPath: "inset(8% 0% 0% 0% round 16px)",
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
        clipPath: "inset(0% 0% 0% 0% round 16px)",
      }}
      viewport={{ once: true, amount: "some", margin: "0px 0px 40px 0px" }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth vertical parallax depth window for showcased product screens & media stages.
 */
export function ScrollParallaxMedia({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [28, -28]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
}

/**
 * Masked upward entrance for numeric KPIs.
 */
export function MaskedMetric({
  value,
  label,
  withBorder = true,
}: {
  value: string;
  label: string;
  withBorder?: boolean;
}) {
  const { menuOpen } = usePortfolio();

  if (menuOpen) {
    return (
      <div
        className={`overflow-hidden ${
          withBorder ? "border-t border-[var(--border-subtle)] pt-5" : ""
        }`}
      >
        <p className="font-metric text-6xl sm:text-7xl md:text-8xl lg:text-[116px] font-normal leading-[0.9] text-[var(--fg)]">
          {value}
        </p>
        {label ? (
          <p className="mt-3 text-sm text-[var(--text-subtle)]">{label}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden ${
        withBorder ? "border-t border-[var(--border-subtle)] pt-5" : ""
      }`}
    >
      <motion.div
        initial={{ y: 32, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, amount: "some", margin: "0px 0px 40px 0px" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <p className="font-metric text-6xl sm:text-7xl md:text-8xl lg:text-[116px] font-normal leading-[0.9] text-[var(--fg)]">
          {value}
        </p>
      </motion.div>
      {label ? (
        <p className="mt-3 text-sm text-[var(--text-subtle)]">{label}</p>
      ) : null}
    </div>
  );
}

/**
 * Architectural horizontal 1px hairline rule that draws left-to-right on scroll entrance.
 */
export function ScrollHairline({ className = "" }: { className?: string }) {
  return (
    <motion.div
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformOrigin: "left center" }}
      className={`h-[1px] w-full bg-[var(--border-subtle)] ${className}`}
    />
  );
}
