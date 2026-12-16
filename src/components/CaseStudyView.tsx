"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Code2, Expand, ExternalLink, X } from "lucide-react";
import { ProjectItem, usesRealScreenshot } from "@/data/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";
import { extractImagePalette, ShaderPalette } from "@/lib/extractImagePalette";
import { ShaderBackdrop } from "@/components/ShaderBackdrop";
import { ProjectMockup } from "@/components/ProjectMockup";
import {
  MaskedMetric,
  MaskedReveal,
  ScrollFadeText,
  ScrollParallaxMedia,
} from "@/components/ScrollReveal";
import { Footer } from "@/components/Footer";

export function CaseStudyView({
  project,
  nextProject,
}: {
  project: ProjectItem;
  nextProject: ProjectItem;
}) {
  const { theme } = usePortfolio();
  const isLight = theme === "light";
  const hasRealScreenshot = usesRealScreenshot(project);
  const [lightbox, setLightbox] = useState<{ src: string; caption: string } | null>(
    null
  );
  const [extractedState, setExtractedState] = useState<{
    src: string;
    palette: ShaderPalette;
  } | null>(null);

  const heroPalette =
    extractedState?.src === project.imageSrc
      ? extractedState.palette
      : project.shaderColors;

  useEffect(() => {
    let active = true;
    extractImagePalette(project.imageSrc, project.shaderColors).then(
      (extracted) => {
        if (active) {
          setExtractedState({ src: project.imageSrc, palette: extracted });
        }
      }
    );
    return () => {
      active = false;
    };
  }, [project.imageSrc, project.shaderColors]);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox]);

  return (
    <div className="min-h-screen bg-transparent text-[var(--fg)]">
      <main className="mx-auto max-w-[1440px]">
        {/* CaseStudyHero */}
        <section className="px-4 sm:px-6 pt-24 sm:pt-28 md:pt-36">
          <Link
            href="/work"
            className="inline-flex h-9 sm:h-7 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 sm:px-3.5 text-xs text-[var(--text-regular)] transition-colors hover:text-[var(--fg)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Work</span>
          </Link>

          {/* 140px Serif Title with Subtle Rise */}
          <motion.div
            initial={{ y: 16 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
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
          </motion.div>
        </section>

        {/* Full-Bleed Hero Media Stage with Vertical Depth Parallax */}
        <section className="relative mx-3 sm:mx-6 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-black min-h-[300px] sm:min-h-[440px] lg:min-h-[580px] flex items-center justify-center p-3.5 sm:p-10 lg:p-12">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3.5 z-10 h-1.5 w-1.5 bg-white/35"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 right-3.5 z-10 h-1.5 w-1.5 bg-white/35"
          />
          <ShaderBackdrop
            primaryColor={heroPalette.primary}
            secondaryColor={heroPalette.secondary}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-32 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
          />
          {!hasRealScreenshot && (
            <img
              src={project.imageSrc}
              alt={project.name}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55 mix-blend-lighten"
            />
          )}
          <ScrollParallaxMedia
            className={`relative z-10 w-full ${
              hasRealScreenshot ? "max-w-4xl" : "max-w-3xl"
            }`}
          >
            {hasRealScreenshot ? (
              <button
                type="button"
                onClick={() =>
                  setLightbox({
                    src: project.imageSrc,
                    caption: project.mockupCaption,
                  })
                }
                className="group relative block w-full overflow-hidden rounded-xl border border-white/20 bg-[#09090b]/95 shadow-2xl text-left cursor-zoom-in"
              >
                <div className="flex items-center justify-between border-b border-white/10 bg-black/70 px-3.5 py-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-white/25" />
                    <span className="ml-2 truncate font-mono-tech text-[11px] text-white/60">
                      {project.liveUrl || project.githubUrl || project.name}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-white/45 transition-colors group-hover:text-white">
                    <Expand className="h-3 w-3" />
                    <span className="hidden sm:inline">Expand</span>
                  </span>
                </div>
                <img
                  src={project.imageSrc}
                  alt={project.name}
                  className="w-full max-h-[520px] object-contain bg-black transition-transform duration-500 group-hover:scale-[1.015]"
                />
              </button>
            ) : (
              <div className="overflow-hidden rounded-xl border border-white/20 bg-[#09090b]/90 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-white/10 bg-black/70 px-3.5 py-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-white/25" />
                    <span className="ml-2 truncate font-mono-tech text-[11px] text-white/60">
                      {project.liveUrl || project.githubUrl || project.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        src: project.imageSrc,
                        caption: project.mockupCaption,
                      })
                    }
                    className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-white/55 transition-colors hover:text-white cursor-zoom-in"
                  >
                    <Expand className="h-3 w-3" />
                    <span className="hidden sm:inline">Expand</span>
                  </button>
                </div>
                <div className="p-2 sm:p-3">
                  <ProjectMockup type={project.mockupType} compact />
                </div>
              </div>
            )}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-xs text-white/90">
              <span className="font-mono-tech drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
                {project.mockupCaption}
              </span>
              <div className="flex items-center gap-2.5">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/60 px-4 py-2 sm:px-3.5 sm:py-1.5 text-white hover:bg-white hover:text-black transition-colors"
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
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#584dff] px-4 py-2 sm:px-3.5 sm:py-1.5 text-white hover:bg-[#6d63ff] transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            </div>
          </ScrollParallaxMedia>
        </section>

        {/* TitleAndText: 56px Editorial Intro in Cols 1-5 (Metalab exact #uber-intro proportion) */}
        <section className="px-4 sm:px-6 pt-16 sm:pt-28 md:pt-40 pb-16 sm:pb-24 grid grid-cols-1 md:grid-cols-6 gap-6">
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
                  ? "grid-cols-1 max-w-4xl mx-auto"
                  : project.gallery.length === 2
                    ? "grid-cols-1 md:grid-cols-2"
                    : "grid-cols-1 md:grid-cols-3"
              }`}
            >
              {project.gallery.map((item, idx) => (
                <MaskedReveal
                  key={item.src}
                  className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] shadow-lg"
                >
                  <button
                    type="button"
                    onClick={() => setLightbox(item)}
                    className="group block w-full text-left cursor-zoom-in"
                  >
                    <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-black/5 px-4 py-2.5 dark:bg-white/[0.03]">
                      <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--text-subtle)]">
                        View 0{idx + 1}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[var(--text-subtle)] transition-colors group-hover:text-[var(--fg)]">
                        <Expand className="h-3 w-3" />
                      </span>
                    </div>
                    <div
                      className={`flex aspect-[16/10] w-full items-center justify-center overflow-hidden p-3 transition-colors ${
                        isLight ? "bg-[#cfd3dc]" : "bg-[#0c0d13]"
                      }`}
                    >
                      <img
                        src={item.src}
                        alt={item.caption}
                        className="max-h-full w-auto max-w-full rounded-lg object-contain shadow-md ring-1 ring-black/15 transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <p className="border-t border-[var(--border-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--text-subtle)]">
                      {item.caption}
                    </p>
                  </button>
                </MaskedReveal>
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
        <section className="relative overflow-hidden py-20 sm:py-24 md:py-32">
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden whitespace-nowrap opacity-[0.06] sm:opacity-15">
            <div className="animate-marquee">
              {Array.from({ length: 4 }).map((_, i) => (
                <span
                  key={i}
                  className="mx-6 sm:mx-10 font-editorial text-[72px] sm:text-[120px] md:text-[220px] font-light leading-none"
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

      {/* Stage-the-Focus Screenshot Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/84 p-4 sm:p-8 backdrop-blur-xl"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#0a0a0f] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <p className="truncate pr-4 font-mono-tech text-xs text-white/75">
                  {lightbox.caption}
                </p>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 text-xs text-white transition-colors hover:bg-white/20 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Close</span>
                </button>
              </div>
              <div className="flex max-h-[78vh] items-center justify-center bg-black p-3">
                <img
                  src={lightbox.src}
                  alt={lightbox.caption}
                  className="max-h-[74vh] w-auto rounded-lg object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
