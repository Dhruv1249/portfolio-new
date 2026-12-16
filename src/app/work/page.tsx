"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ProjectCategory, usesRealScreenshot } from "@/data/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";
import { ScrollFadeText, ScrollHairline } from "@/components/ScrollReveal";
import { Footer } from "@/components/Footer";

const CATEGORIES: ("All" | ProjectCategory)[] = [
  "All",
  "Systems & Rust",
  "AI & ML",
  "Cloud & K8s",
  "Full Stack",
];

export default function WorkPage() {
  const { projects } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ProjectCategory
  >("All");

  const filtered =
    selectedCategory === "All"
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  return (
    <div className="min-h-screen bg-transparent text-[var(--fg)]">
      <main className="mx-auto max-w-[1440px]">
        {/* Sticky Editorial Hero with Subtle Motion & Two-Tone Typography (immediately visible on SSR) */}
        <section className="flex min-h-[340px] md:h-[440px] items-center px-6 pt-24 pb-8">
          <motion.div
            initial={{ y: 14 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-5xl"
          >
            <p className="mb-4 font-mono-tech text-[11px] uppercase tracking-widest text-[var(--text-subtle)]">
              [ 01 — Selected Index · {projects.length} Systems ]
            </p>
            <h1 className="font-editorial text-5xl sm:text-7xl md:text-[88px] font-light leading-[1.06] tracking-[-0.02em]">
              A sample of my work{" "}
              <span className="text-[var(--text-subtle)]">
                — from bare metal to cloud
              </span>
            </h1>
          </motion.div>
        </section>

        {/* Filter Bar matching Metalab WorkList_filterByNav */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 px-5 sm:px-6 py-5 sm:py-6">
          <span className="text-[14px] sm:text-[15px] text-[var(--text-subtle)] mr-1">
            Filter by:
          </span>
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`relative min-h-[36px] sm:min-h-0 sm:h-7 rounded-full px-4 text-[13px] font-normal tracking-[-0.01em] transition-colors cursor-pointer ${
                  active
                    ? "text-white"
                    : "bg-[var(--button-bg)] text-[var(--fg)] hover:bg-[var(--button-bg-hover)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="work-filter-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#584dff]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>
        <ScrollHairline />

        {/* Architectural Project Rows with Crisp Scroll-Up Pop (all visible in Menu preview) */}
        <div className="pb-24">
          {filtered.map((project, index) => (
            <ScrollFadeText
              key={project.slug}
              className="border-b border-[var(--border-subtle)]"
            >
              <Link
                href={`/work/${project.slug}`}
                className="group grid grid-cols-1 gap-4 md:gap-6 px-5 sm:px-6 py-7 md:py-10 min-h-0 md:min-h-[168px] md:grid-cols-[100px_repeat(12,minmax(0,1fr))] md:items-center transition-colors hover:bg-[var(--bg-subtle)]/45"
              >
                {/* Track 1: Index */}
                <div className="flex items-center gap-3 md:col-start-1 md:col-span-1">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] font-editorial text-2xl font-light group-hover:border-[#584dff] group-hover:text-[#584dff] transition-colors">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                </div>

                {/* Tracks 2-5: Title + Concise Description */}
                <div className="md:col-start-2 md:col-span-4 space-y-2">
                  <div className="flex items-baseline gap-2.5">
                    <h2 className="font-editorial text-3xl md:text-4xl font-light tracking-[-0.02em] transition-colors group-hover:text-[#584dff]">
                      {project.name}
                    </h2>
                    <span className="hidden sm:inline-block font-mono-tech text-[10px] text-[var(--text-subtle)]">
                      [ {project.category} ]
                    </span>
                  </div>
                  <p className="max-w-md text-[15px] leading-[1.45] tracking-[-0.01em] text-[var(--text-regular)]">
                    {project.summary}
                  </p>
                </div>

                {/* Tracks 6-8: Sleek Vucko-Style Thumbnail Peeking at Rest & Vivid Focus on Hover */}
                <div className="hidden md:flex md:col-start-6 md:col-span-3 justify-center">
                  <div className="relative h-[116px] w-[192px] overflow-hidden rounded-xl border border-[var(--border-subtle)]/70 bg-black/85 opacity-35 grayscale scale-[0.94] shadow-md transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-hover:grayscale-0 group-hover:scale-105 group-hover:border-[#584dff]/55 group-hover:shadow-2xl">
                    <img
                      src={project.imageSrc}
                      alt={project.name}
                      className={`h-full w-full object-cover ${
                        usesRealScreenshot(project) ? "object-top" : "object-center"
                      }`}
                    />
                    <span className="absolute bottom-2 left-2 rounded-full border border-white/15 bg-black/75 px-2.5 py-0.5 font-mono-tech text-[9px] text-white/90 backdrop-blur-md">
                      {project.shortTag}
                    </span>
                  </div>
                </div>

                {/* Tracks 9-11: Disciplines */}
                <div className="md:col-start-9 md:col-span-3">
                  <ul className="space-y-1.5 text-[14px] leading-snug text-[var(--text-subtle)]">
                    {project.disciplines.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>

                {/* Tracks 12-13: View Case Study centered vertically on far right */}
                <div className="pt-1 md:pt-0 md:col-start-12 md:col-span-2 md:flex md:items-center md:justify-end">
                  <span className="relative inline-block py-1 md:py-0 whitespace-nowrap text-[15px] font-normal tracking-[-0.01em] text-[var(--fg)]">
                    View case study
                    <span className="absolute left-0 -bottom-0.5 h-[1px] w-0 bg-[#584dff] transition-all duration-400 group-hover:w-full" />
                  </span>
                </div>
              </Link>
            </ScrollFadeText>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
