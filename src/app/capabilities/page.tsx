"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  MaskedMetric,
  MaskedReveal,
  ScrollFadeText,
  ScrollHairline,
} from "@/components/ScrollReveal";
import {
  CapabilityArtworkMode,
  CapabilityCanvasCard,
} from "@/components/CapabilityCanvasCard";
import { Footer } from "@/components/Footer";

const DISCIPLINES = [
  {
    title: "Systems & Low-Level",
    items: [
      "no_std Rust Kernels & FFI",
      "EEVDF / BORE Task Scheduling",
      "Buddy + Slab Memory Allocators",
      "Ring 3 Isolation & Syscalls",
      "High-Throughput Actix & Tokio",
      "Deterministic Graph Engines",
    ],
  },
  {
    title: "Distributed Cloud & K8s",
    items: [
      "K3s & Kubernetes Operators",
      "Multi-Cloud OCI · GCP · AWS",
      "Traefik Ingress & cert-manager",
      "Prometheus & Grafana Telemetry",
      "Jenkins & GitHub Actions CI/CD",
      "AES-256-GCM Zero-Trust Gateways",
    ],
  },
  {
    title: "AI Engineering & Product UI",
    items: [
      "Model Context Protocol (MCP)",
      "Multi-Model Cascading Pipelines",
      "Human-in-the-Loop Agent Safety",
      "Hierarchical XGBoost & GIS",
      "Next.js · TypeScript · Motion",
      "WebGL Shaders & Editor Tooling",
    ],
  },
];

const PRINCIPLES = [
  {
    num: "01",
    title: "Systems-first thinking",
    desc: "Understand the memory layout, network boundary, and failure modes before writing the abstraction.",
  },
  {
    num: "02",
    title: "Deterministic guarantees",
    desc: "From pure Rust fault localization to automated 0-byte kernel leak harnesses, correctness is verified continuously.",
  },
  {
    num: "03",
    title: "Human-in-the-loop AI",
    desc: "Autonomous agents should accelerate workflows while placing cryptographic and UI confirmation gates on destructive actions.",
  },
  {
    num: "04",
    title: "Resilient multi-model cascades",
    desc: "Production AI blends circuit breakers, fallback models, and local caching so rate limits never break the user experience.",
  },
  {
    num: "05",
    title: "Zero-friction interfaces",
    desc: "Complex infrastructure deserves typography, motion, and clarity that feel effortless to operate.",
  },
  {
    num: "06",
    title: "Shipped & measurable",
    desc: "Every architecture is built to survive real loads—from 500 telemetry msgs/sec to 10,600+ live indexed listings.",
  },
];

const HERO_CARDS: {
  index: string;
  label: string;
  sublabel: string;
  mode: CapabilityArtworkMode;
  accentHex: string;
}[] = [
  {
    index: "01",
    label: "Kernel & Memory",
    sublabel: "Ring 0->3 · Allocators",
    mode: "wireframe",
    accentHex: "#584dff",
  },
  {
    index: "02",
    label: "AI & Protocols",
    sublabel: "MCP · Agentic Cascades",
    mode: "glyph",
    accentHex: "#8c72ff",
  },
  {
    index: "03",
    label: "Cloud & Grid",
    sublabel: "K3s Failover · Telemetry",
    mode: "topographic",
    accentHex: "#3898ff",
  },
];

export default function CapabilitiesPage() {
  return (
    <div className="min-h-screen bg-transparent text-[var(--fg)]">
      <main className="pt-32 pb-24 md:pt-40">
        {/* Centered Serif Hero with Subtle Rise & Two-Tone Heading */}
        <section className="mx-auto max-w-[1440px] px-6 text-center">
          <motion.div
            initial={{ y: 14 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="mb-4 font-mono-tech text-xs uppercase tracking-widest text-[var(--text-subtle)]">
              [ Capabilities &amp; Craft ]
            </p>
            <h1 className="mx-auto max-w-4xl font-editorial text-5xl sm:text-7xl md:text-[88px] font-light leading-[1.02] tracking-[-0.02em]">
              Odds are you need both{" "}
              <span className="text-[var(--text-subtle)]">
                deep systems &amp; sharp interfaces
              </span>
            </h1>
          </motion.div>

          {/* 3-Column Live Architectural Canvas Cards */}
          <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-3">
            {HERO_CARDS.map((card) => (
              <div
                key={card.label}
                className="group relative h-64 md:h-80 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#08080c]"
              >
                <CapabilityCanvasCard
                  mode={card.mode}
                  accentHex={card.accentHex}
                />
                {/* Subtle bottom scrim so canvas art never washes out pill labels */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-28 bg-gradient-to-t from-[#08080c] via-[#08080c]/75 to-transparent"
                />
                {/* Crisp ICOMAT-style corner registration ticks */}
                <span className="pointer-events-none absolute top-3 left-3 z-10 h-1.5 w-1.5 bg-white/35" />
                <span className="pointer-events-none absolute top-3 right-3 z-10 h-1.5 w-1.5 bg-white/35" />
                <div className="pointer-events-none relative z-10 flex h-full items-end justify-between p-5 text-left">
                  <div>
                    <span className="inline-block rounded-full border border-white/20 bg-black/65 px-3.5 py-1.5 font-mono-tech text-xs text-white backdrop-blur-md">
                      {card.label}
                    </span>
                    <p className="mt-2 font-mono-tech text-[10px] uppercase tracking-widest text-white/50">
                      {card.sublabel}
                    </p>
                  </div>
                  <span className="font-mono-tech text-[11px] text-white/35">
                    {card.index}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2-Column Intro + 3-Column Discipline Breakdown */}
        <section className="mx-auto mt-28 max-w-[1440px] px-6">
          <ScrollFadeText className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-4">
              <h2 className="font-editorial text-4xl md:text-5xl font-light">
                What I build
              </h2>
            </div>
            <div className="md:col-span-8">
              <p className="text-xl md:text-3xl leading-[1.32] text-[var(--text-regular)]">
                I bridge low-level engineering with modern product execution—writing Rust kernels and Kubernetes operators with the same attention to detail as interactive React &amp; Flutter interfaces.
              </p>
            </div>
          </ScrollFadeText>

          <ScrollHairline className="mt-16" />
          <div className="grid grid-cols-1 gap-10 pt-12 md:grid-cols-3">
            {DISCIPLINES.map((col) => (
              <MaskedReveal key={col.title}>
                <h3 className="font-editorial text-2xl md:text-3xl font-light text-[var(--fg)]">
                  {col.title}
                </h3>
                <ul className="mt-5 space-y-2.5 text-sm text-[var(--text-regular)]">
                  {col.items.map((item) => (
                    <li
                      key={item}
                      className="border-b border-[var(--border-subtle)]/60 pb-2"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </MaskedReveal>
            ))}
          </div>
        </section>

        {/* Oversized Marquee */}
        <section className="mt-28 overflow-hidden border-y border-[var(--border-subtle)] py-10">
          <div className="animate-marquee whitespace-nowrap">
            {Array.from({ length: 4 }).map((_, i) => (
              <span
                key={i}
                className="mx-8 font-editorial text-6xl sm:text-7xl md:text-8xl font-light text-[var(--fg)]"
              >
                From bare metal to production cloud ·
              </span>
            ))}
          </div>
        </section>

        {/* Numbered Principles (01-06) with #584dff Hairline Dividers */}
        <section className="mx-auto mt-28 max-w-[1440px] px-6">
          <p className="mb-10 font-mono-tech text-xs uppercase tracking-widest text-[var(--text-subtle)]">
            Engineering Principles
          </p>
          <div className="space-y-2">
            {PRINCIPLES.map((p) => (
              <ScrollFadeText
                key={p.num}
                className="grid grid-cols-1 gap-4 border-b border-[#584dff]/45 py-8 md:grid-cols-12 md:items-baseline"
              >
                <span className="font-editorial text-4xl md:text-5xl text-[#584dff] md:col-span-2">
                  {p.num}
                </span>
                <h3 className="font-editorial text-3xl md:text-4xl font-light md:col-span-4">
                  {p.title}
                </h3>
                <p className="text-sm md:text-base text-[var(--text-regular)] md:col-span-6">
                  {p.desc}
                </p>
              </ScrollFadeText>
            ))}
          </div>
        </section>

        {/* Real-World Impact Metrics */}
        <section className="mx-auto mt-28 max-w-[1440px] px-6">
          <h2 className="mb-10 max-w-2xl font-editorial text-4xl sm:text-5xl md:text-6xl font-light leading-[1.02]">
            Measured in real-world throughput &amp; impact
          </h2>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            <MaskedMetric
              value="500K+"
              label="Concurrent threads stress-tested in Kernel-r"
            />
            <MaskedMetric
              value="23"
              label="Top global teams out of 11,500+ at NASA Space Apps"
            />
            <MaskedMetric
              value="24 GB"
              label="NASA MERRA-2 & ERA5 climate corpus modeled"
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
