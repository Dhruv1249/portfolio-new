"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProjectCategory } from "@/data/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";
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
        {/* Sticky Editorial Hero matching Metalab WorkList_titleContainer */}
        <section className="flex min-h-[340px] md:h-[450px] items-center px-6 pt-24 pb-8">
          <h1 className="font-editorial text-5xl sm:text-7xl md:text-[88px] font-light leading-[1.1] tracking-[-0.02em] max-w-5xl">
            A sample of my work — from bare metal to cloud
          </h1>
        </section>

        {/* Filter Bar matching Metalab WorkList_filterByNav */}
        <div className="flex flex-wrap items-center gap-3 px-6 py-6 border-b border-[var(--border-subtle)]">
          <span className="text-[15px] text-[var(--text-subtle)] mr-1">
            Filter by:
          </span>
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`h-6 rounded-full px-4 text-[13px] font-normal tracking-[-0.01em] transition-colors cursor-pointer ${
                  active
                    ? "bg-[#584dff] text-white"
                    : "bg-[var(--button-bg)] text-[var(--fg)] hover:bg-[var(--button-bg-hover)]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Metalab 100px + 12-Col Editorial Table (exact 13-track math + vertical centering) */}
        <div className="divide-y divide-[var(--border-subtle)] pb-24">
          {filtered.map((project, index) => (
            <Link
              key={project.slug}
              href={`/work/${project.slug}`}
              className="group grid grid-cols-1 gap-6 px-6 py-10 min-h-[168px] md:grid-cols-[100px_repeat(12,minmax(0,1fr))] md:items-center transition-colors hover:bg-[var(--bg-subtle)]/40"
            >
              {/* Track 1: Index */}
              <div className="flex items-center gap-3 md:col-start-1 md:col-span-1">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] font-editorial text-2xl font-light group-hover:border-[#584dff] group-hover:text-[#584dff] transition-colors">
                  {String(index + 1).padStart(2, "0")}
                </div>
              </div>

              {/* Tracks 2-5: Title + Concise Description */}
              <div className="md:col-start-2 md:col-span-4 space-y-2">
                <h2 className="font-editorial text-3xl md:text-4xl font-light tracking-[-0.02em] transition-colors group-hover:text-[#584dff]">
                  {project.name}
                </h2>
                <p className="max-w-md text-[15px] leading-[1.45] tracking-[-0.01em] text-[var(--text-regular)]">
                  {project.summary}
                </p>
              </div>

              {/* Tracks 6-8: Expandable Artwork Preview on Row Hover */}
              <div className="hidden md:flex md:col-start-6 md:col-span-3 justify-center overflow-hidden">
                <div className="h-0 w-[240px] overflow-hidden rounded-lg border border-transparent transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:h-[148px] group-hover:border-[var(--border-subtle)]">
                  <img
                    src={project.imageSrc}
                    alt={project.name}
                    className="h-[148px] w-[240px] object-cover"
                  />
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
              <div className="md:col-start-12 md:col-span-2 md:flex md:items-center md:justify-end">
                <span className="relative inline-block whitespace-nowrap text-[15px] font-normal tracking-[-0.01em] text-[var(--fg)]">
                  View case study
                  <span className="absolute left-0 -bottom-0.5 h-[1px] w-0 bg-[#584dff] transition-all duration-400 group-hover:w-full" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
