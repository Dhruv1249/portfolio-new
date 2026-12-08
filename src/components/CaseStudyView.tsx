"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Code2, ExternalLink } from "lucide-react";
import { ProjectItem, usesRealScreenshot } from "@/data/portfolio";
import { ShaderBackdrop } from "@/components/ShaderBackdrop";
import { ProjectMockup } from "@/components/ProjectMockup";
import { MaskedMetric, ScrollFadeText } from "@/components/ScrollReveal";
import { Footer } from "@/components/Footer";

export function CaseStudyView({
  project,
  nextProject,
}: {
  project: ProjectItem;
  nextProject: ProjectItem;
}) {
  const hasRealScreenshot = usesRealScreenshot(project);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <main className="mx-auto max-w-[1440px]">
        {/* CaseStudyHero */}
        <section className="px-6 pt-28 md:pt-36">
          <Link
            href="/work"
            className="inline-flex h-7 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 text-xs text-[var(--text-regular)] transition-colors hover:text-[var(--fg)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Work</span>
          </Link>

          {/* 140px Serif Title matching Metalab CaseStudyHero h1 */}
          <h1 className="mt-8 font-editorial text-6xl sm:text-8xl lg:text-[140px] font-light leading-[1.08] tracking-[-0.015em]">
            {project.name}
          </h1>

          {/* 6-Col Metadata Strip matching Metalab textContainer */}
          <div className="mt-10 grid grid-cols-1 gap-6 pb-8 sm:grid-cols-6">
            <div className="sm:col-span-2">
              <p className="text-[15px] font-medium">Project Type</p>
              <p className="mt-1 text-[15px] text-[var(--text-subtle)]">
                {project.category} · {project.role}
              </p>
            </div>
            <div className="sm:col-start-4 sm:col-span-1">
              <p className="text-[15px] font-medium">Timeline</p>
              <p className="mt-1 text-[15px] text-[var(--text-subtle)]">
                {project.timeline}
              </p>
            </div>
            <div className="sm:col-start-5 sm:col-span-2">
              <p className="text-[15px] font-medium">Deliverables</p>
              <p className="mt-1 text-[15px] text-[var(--text-subtle)]">
                {project.stack.join(", ")}
              </p>
            </div>
          </div>
        </section>

        {/* Full-Bleed Hero Media Stage (Real Screenshot Frame or Artwork + Interactive Mockup) */}
        <section className="relative mx-6 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-black min-h-[440px] lg:min-h-[580px] flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <ShaderBackdrop
            primaryColor={project.shaderColors.primary}
            secondaryColor={project.shaderColors.secondary}
          />
          {!hasRealScreenshot && (
            <img
              src={project.imageSrc}
              alt={project.name}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55 mix-blend-lighten"
            />
          )}
          <div
            className={`relative z-10 w-full ${
              hasRealScreenshot ? "max-w-4xl" : "max-w-3xl"
            }`}
          >
            {hasRealScreenshot ? (
              <div className="overflow-hidden rounded-xl border border-white/20 bg-[#09090b]/95 shadow-2xl">
                <div className="flex items-center gap-1.5 border-b border-white/10 bg-black/70 px-3.5 py-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  <span className="ml-2 truncate font-mono-tech text-[11px] text-white/60">
                    {project.liveUrl || project.githubUrl || project.name}
                  </span>
                </div>
                <img
                  src={project.imageSrc}
                  alt={project.name}
                  className="w-full max-h-[520px] object-contain bg-black"
                />
              </div>
            ) : (
              <ProjectMockup type={project.mockupType} compact />
            )}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-xs text-white/80">
              <span className="font-mono-tech">{project.mockupCaption}</span>
              <div className="flex items-center gap-2.5">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/60 px-3.5 py-1.5 text-white hover:bg-white hover:text-black transition-colors"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>Source</span>
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#584dff] px-3.5 py-1.5 text-white hover:bg-[#6d63ff] transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* TitleAndText: 56px Editorial Intro in Cols 1-5 (Metalab exact #uber-intro proportion) */}
        <section className="px-6 pt-28 md:pt-40 pb-24 grid grid-cols-1 md:grid-cols-6 gap-6">
          <ScrollFadeText className="md:col-span-5">
            <p className="mb-5 text-[20px] font-normal text-[var(--fg)]">
              Overview
            </p>
            <p className="text-3xl sm:text-4xl lg:text-[54px] font-normal leading-[1.2] tracking-[-0.02em] text-[var(--text-regular)]">
              {project.editorialIntro}
            </p>
          </ScrollFadeText>
        </section>

        {/* Product Screens & Additional Interface Views */}
        {project.gallery && project.gallery.length > 0 && (
          <section className="px-6 pb-24">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 font-mono-tech text-xs uppercase tracking-widest text-[var(--text-subtle)]">
                  Product Surfaces
                </p>
                <h2 className="text-2xl sm:text-4xl font-normal leading-[1.15] tracking-[-0.02em]">
                  Key views &amp; workflows
                </h2>
              </div>
              <span className="font-mono-tech text-xs text-[var(--text-subtle)]">
                {project.gallery.length} captured view{project.gallery.length > 1 ? "s" : ""}
              </span>
            </div>

            <div
              className={`grid gap-6 ${
                project.gallery.length === 1
                  ? "grid-cols-1 max-w-4xl"
                  : project.gallery.length === 2
                    ? "grid-cols-1 md:grid-cols-2"
                    : "grid-cols-1 md:grid-cols-3"
              }`}
            >
              {project.gallery.map((item, idx) => (
                <ScrollFadeText
                  key={item.src}
                  className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] shadow-lg"
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-black/5 px-4 py-2.5 dark:bg-white/[0.03]">
                    <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--text-subtle)]">
                      View 0{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--border-subtle)]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--border-subtle)]" />
                    </div>
                  </div>
                  <div className="aspect-[16/10] w-full bg-[#09090b] p-2">
                    <img
                      src={item.src}
                      alt={item.caption}
                      className="h-full w-full rounded-lg object-contain"
                    />
                  </div>
                  <p className="border-t border-[var(--border-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--text-subtle)]">
                    {item.caption}
                  </p>
                </ScrollFadeText>
              ))}
            </div>
          </section>
        )}

        {/* Narrative Architecture Sections */}
        <section className="px-6 pb-24">
          <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
            {project.sections.map((section, idx) => (
              <ScrollFadeText
                key={section.title}
                className="grid grid-cols-1 gap-6 py-12 md:grid-cols-12"
              >
                <div className="md:col-span-4">
                  <span className="font-mono-tech text-xs text-[#584dff]">
                    0{idx + 1}
                  </span>
                  <h2 className="mt-2 font-editorial text-3xl md:text-4xl font-light">
                    {section.title}
                  </h2>
                </div>
                <div className="md:col-span-6 md:col-start-6">
                  <p className="text-[18px] md:text-[22px] leading-[1.45] text-[var(--text-regular)]">
                    {section.body}
                  </p>
                </div>
              </ScrollFadeText>
            ))}
          </div>
        </section>

        {/* StatRows: Balanced 12-Col Editorial Grid */}
        <section className="px-6 pb-24">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-3 font-mono-tech text-xs uppercase tracking-widest text-[var(--text-subtle)]">
                0{project.sections.length + 1} · Telemetry &amp; Outcomes
              </p>
              <h2 className="text-3xl sm:text-5xl font-normal leading-[1.15] tracking-[-0.02em]">
                Measured impact &amp; system scale
              </h2>
            </div>
            <p className="max-w-xs text-sm text-[var(--text-subtle)]">
              Verified benchmarks, production scale, and engineering constraints for {project.name}.
            </p>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
            {project.metrics.map((m, idx) => (
              <div
                key={m.label}
                className="grid grid-cols-1 gap-6 py-10 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-4 space-y-1.5">
                  <span className="font-mono-tech text-xs text-[#584dff]">
                    0{idx + 1}
                  </span>
                  <p className="text-lg sm:text-xl font-normal text-[var(--fg)]">
                    {m.label}
                  </p>
                </div>

                <div className="md:col-span-5 md:flex md:justify-end">
                  <MaskedMetric value={m.value} label="" withBorder={false} />
                </div>

                <div className="md:col-span-3 md:text-right">
                  <span className="inline-block rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-1.5 font-mono-tech text-[11px] text-[var(--text-subtle)]">
                    {project.stack[idx] ?? project.category}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* NextCaseStudy: Giant Background Ticker Behind Centered Portrait Card */}
        <section className="relative overflow-hidden py-24 md:py-32">
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden whitespace-nowrap opacity-15">
            <div className="animate-marquee">
              {Array.from({ length: 4 }).map((_, i) => (
                <span
                  key={i}
                  className="mx-10 font-editorial text-[120px] md:text-[220px] font-light leading-none"
                >
                  {nextProject.name} ·
                </span>
              ))}
            </div>
          </div>

          <Link
            href={`/work/${nextProject.slug}`}
            className="group relative z-10 mx-auto flex max-w-[480px] flex-col items-center px-6 text-center"
          >
            <p className="mb-5 font-mono-tech text-xs uppercase tracking-widest text-[var(--text-subtle)]">
              Next Case Study
            </p>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-black shadow-2xl">
              <img
                src={nextProject.imageSrc}
                alt={nextProject.name}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <h3 className="mt-6 font-editorial text-3xl md:text-4xl font-light transition-colors group-hover:text-[#584dff]">
              {nextProject.name}
            </h3>
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
