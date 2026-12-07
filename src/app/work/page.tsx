"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PROJECTS, ProjectCategory } from "@/data/portfolio";
import { Footer } from "@/components/Footer";

const CATEGORIES: ("All" | ProjectCategory)[] = [
  "All",
  "Systems & Rust",
  "AI & ML",
  "Cloud & K8s",
  "Full Stack",
];

export default function WorkPage() {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ProjectCategory
  >("All");

  const filtered =
    selectedCategory === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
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

        {/* Metalab 10rem + 12-Col Editorial Table with Hover Image Expansion */}
        <div className="divide-y divide-[var(--border-subtle)] pb-24">
          {filtered.map((project, index) => (
            <Link
              key={project.slug}
              href={`/work/${project.slug}`}
              className="group grid grid-cols-1 gap-6 px-6 pt-10 pb-14 md:pb-20 min-h-[180px] md:grid-cols-[100px_repeat(12,minmax(0,1fr))] md:items-start transition-colors hover:bg-[var(--bg-subtle)]/40"
            >
              {/* Col 1: Monogram / Index */}
              <div className="flex items-center gap-3 md:block">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] font-editorial text-2xl font-light group-hover:border-[#584dff] group-hover:text-[#584dff] transition-colors">
                  0{index + 1}
                </div>
              </div>

              {/* Cols 2-6: Title + Concise Description */}
              <div className="md:col-span-5 md:col-start-3 space-y-2">
                <h2 className="font-editorial text-3xl md:text-4xl font-light tracking-[-0.02em] transition-colors group-hover:text-[#584dff]">
                  {project.name}
                </h2>
                <p className="max-w-md text-[15px] leading-[1.45] tracking-[-0.01em] text-[var(--text-regular)]">
                  {project.summary}
                </p>
              </div>

              {/* Cols 7-9: Expandable Artwork Preview on Row Hover (Metalab 0 -> 160px height) */}
              <div className="hidden md:flex md:col-span-3 justify-center overflow-hidden">
                <div className="h-0 w-[240px] overflow-hidden rounded-lg border border-transparent transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:h-[156px] group-hover:border-[var(--border-subtle)]">
                  <img
                    src={project.imageSrc}
                    alt={project.name}
                    className="h-[156px] w-[240px] object-cover"
                  />
                </div>
              </div>

              {/* Cols 10-11: Disciplines */}
              <div className="md:col-span-2">
                <ul className="space-y-1.5 text-[14px] leading-snug text-[var(--text-subtle)]">
                  {project.disciplines.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>

              {/* Cols 12-13: View Case Study with Animated Underline */}
              <div className="md:col-span-2 md:flex md:justify-end">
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
