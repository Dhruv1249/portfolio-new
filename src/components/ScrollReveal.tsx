"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export function ScrollFadeText({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.95", "start 0.55"],
  });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.45, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [10, 0]);

  return (
    <motion.div ref={ref} style={{ opacity, y }} className={className}>
      {children}
    </motion.div>
  );
}

export function MaskedMetric({
  value,
  label,
  withBorder = true,
}: {
  value: string;
  label: string;
  withBorder?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.98", "start 0.65"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [28, 0]);
  const opacity = useTransform(scrollYProgress, [0, 1], [0.35, 1]);

  return (
    <div
      ref={ref}
      className={`overflow-hidden ${
        withBorder ? "border-t border-[var(--border-subtle)] pt-5" : ""
      }`}
    >
      <motion.div style={{ y, opacity }}>
        <p className="font-editorial text-6xl sm:text-7xl md:text-8xl lg:text-[116px] font-light leading-[0.9] text-[var(--fg)]">
          {value}
        </p>
      </motion.div>
      {label ? (
        <p className="mt-3 text-sm text-[var(--text-subtle)]">{label}</p>
      ) : null}
    </div>
  );
}
