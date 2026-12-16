"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ProjectItem, usesRealScreenshot } from "@/data/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";
import { Preloader } from "@/components/Preloader";
import { ShaderBackdrop } from "@/components/ShaderBackdrop";
import { ParticleSculpture } from "@/components/ParticleSculpture";
import { ProjectMockup } from "@/components/ProjectMockup";

type HoverTarget = ProjectItem | "all-work" | null;

function HoverPreviewCard({ project }: { project: ProjectItem }) {
  const isReal = usesRealScreenshot(project);
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/15 bg-[#06060a]/90 shadow-2xl backdrop-blur-xl">
      <img
        src={project.imageSrc}
        alt={project.name}
        className={`h-full w-full ${
          isReal
            ? "object-contain bg-[#06060a] p-2 pb-14 opacity-95"
            : "object-cover opacity-80"
        }`}
      />
      {isReal ? (
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border border-white/15 bg-black/75 px-3.5 py-2 backdrop-blur-xl">
          <span className="font-mono-tech text-[11px] text-white/90">
            {project.shortTag}
          </span>
          <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#a7a1ff]">
            Live UI <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      ) : (
        <div className="absolute inset-x-3 bottom-3">
          <ProjectMockup type={project.mockupType} compact />
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  const { projects, featuredProjects, profile } = usePortfolio();
  const [bootReady, setBootReady] = useState(false);
  const [activeTarget, setActiveTarget] = useState<HoverTarget>(null);

  const activeProject =
    activeTarget && activeTarget !== "all-work" ? activeTarget : null;
  const isAllWork = activeTarget === "all-work";

  const shaderPrimary: [number, number, number] = activeProject
    ? activeProject.shaderColors.primary
    : isAllWork
      ? [0.42, 0.38, 1.0]
      : [0.345, 0.302, 1.0];

  const shaderSecondary: [number, number, number] = activeProject
    ? activeProject.shaderColors.secondary
    : isAllWork
      ? [0.05, 0.03, 0.14]
      : [0.04, 0.02, 0.12];

  const shapeMode = activeProject
    ? activeProject.layoutVariant === "layoutType2"
      ? 1
      : activeProject.layoutVariant === "layoutType3"
        ? 2
        : 0
    : isAllWork
      ? 2
      : 0;

  // Keep the 3D particle sculpture centered in open negative space away from each layout's preview card
  const particleOffsetX = activeProject
    ? activeProject.layoutVariant === "layoutType1"
      ? -0.02
      : activeProject.layoutVariant === "layoutType2"
        ? -0.04
        : 0.24
    : isAllWork
      ? -0.1
      : 0.08;

  return (
    <>
      <Preloader onComplete={() => setBootReady(true)} />

      <main
        onMouseLeave={() => setActiveTarget(null)}
        className="relative min-h-screen lg:h-screen w-full overflow-x-hidden lg:overflow-hidden bg-[#030306] text-white select-none"
      >
        {/* Subtle Retina WebGL Atmospheric Backdrop */}
        <ShaderBackdrop
          primaryColor={shaderPrimary}
          secondaryColor={shaderSecondary}
          smoothTransition
          className="opacity-35"
        />

        {/* Igloo-Inspired 38,000-Particle 3D Sculpture */}
        <ParticleSculpture
          accentColor={shaderPrimary}
          shapeMode={shapeMode}
          offsetX={particleOffsetX}
          className="z-[2]"
        />

        {/* 12-Column Viewport-Locked Stage */}
        <div className="pointer-events-none relative z-10 mx-auto flex min-h-screen lg:min-h-0 lg:block h-full max-w-[1600px] flex-col justify-between px-5 sm:px-6 pt-24 pb-8 lg:pt-0 lg:pb-0">
          {/* Left-Aligned Vertical Pill Stack */}
          <motion.nav
            aria-label="Featured projects"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: bootReady ? 1 : 0, x: bootReady ? 0 : -8 }}
            transition={{ duration: 0.6, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto relative z-30 mb-8 flex flex-row flex-wrap gap-2 sm:gap-1.5 lg:fixed lg:left-6 lg:top-1/2 lg:mb-0 lg:-translate-y-1/2 lg:flex-col lg:items-start lg:gap-1.5"
          >
            {featuredProjects.map((project) => {
              const isSelected = activeProject?.slug === project.slug;
              return (
                <Link
                  key={project.slug}
                  href={`/work/${project.slug}`}
                  onMouseEnter={() => setActiveTarget(project)}
                  onFocus={() => setActiveTarget(project)}
                  className={`flex h-9 sm:h-8 items-center whitespace-nowrap rounded-full px-4 text-[14px] sm:text-[15px] font-normal tracking-[-0.01em] backdrop-blur-[14px] transition-all duration-300 ${
                    isSelected
                      ? "bg-white text-black shadow-[0_0_24px_rgba(255,255,255,0.28)]"
                      : "bg-[rgba(185,185,185,0.2)] text-white/95 hover:bg-white/30"
                  }`}
                >
                  {project.name}
                </Link>
              );
            })}

            <Link
              href="/work"
              onMouseEnter={() => setActiveTarget("all-work")}
              onFocus={() => setActiveTarget("all-work")}
              className={`flex h-9 sm:h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[14px] sm:text-[15px] font-normal tracking-[-0.01em] backdrop-blur-[14px] transition-all duration-300 ${
                isAllWork
                  ? "bg-white text-black shadow-[0_0_24px_rgba(255,255,255,0.28)]"
                  : "bg-[rgba(185,185,185,0.2)] text-white/95 hover:bg-white/30"
              }`}
            >
              <span>All Work</span>
              <ArrowRight className="h-3.5 w-3.5 opacity-80" />
            </Link>
          </motion.nav>

          {/* Center / Full-Viewport Content Switcher */}
          <AnimatePresence mode="wait">
            {/* IDLE HERO */}
            {!activeTarget && (
              <motion.div
                key="idle-hero"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full lg:grid lg:grid-cols-12 lg:gap-6"
              >
                <p className="max-w-[260px] text-[16px] leading-[1.4] tracking-[-0.01em] text-[#cac5ca] [text-shadow:0_2px_18px_rgba(0,0,0,0.9)] lg:absolute lg:top-[25vh] lg:left-[58.333%]">
                  {profile.heroSubline}
                </p>

                <div className="mt-10 sm:mt-16 lg:mt-0 lg:col-start-5 lg:col-span-8 lg:self-end lg:pb-[16vh]">
                  <h1 className="font-editorial text-[54px] sm:text-7xl lg:text-[88px] font-light leading-[1.0] tracking-[-0.02em] text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.85)]">
                    <span className="block">{profile.heroLine1}</span>
                    <span className="block lg:ml-[200px]">{profile.heroLine2}</span>
                  </h1>
                </div>

                {/* Compact Mobile Exploration Strip */}
                <div className="pointer-events-auto mt-10 flex items-center justify-between gap-3 border-t border-white/15 pt-4 lg:hidden">
                  <Link
                    href="/work"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-xs text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black"
                  >
                    <span>Explore {projects.length} projects</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/capabilities"
                    className="inline-flex h-9 items-center rounded-full border border-white/15 bg-black/40 px-4 text-xs text-white/80 backdrop-blur-md transition-colors hover:text-white"
                  >
                    Capabilities
                  </Link>
                </div>

                <p className="hidden lg:block fixed bottom-6 right-6 font-mono-tech text-[11px] uppercase tracking-widest text-white/40">
                  Sweep cursor to disperse · Hover pills to inspect
                </p>
              </motion.div>
            )}

            {/* ALL WORK HOVER TAKEOVER */}
            {isAllWork && (
              <motion.div
                key="all-work-preview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full lg:grid lg:grid-cols-12 lg:gap-6 lg:items-center"
              >
                <div className="lg:col-start-4 lg:col-span-4 space-y-3">
                  <p className="text-[15px] tracking-[-0.01em] text-[#cac5ca]">
                    From bare metal to cloud
                  </p>
                  <h2 className="font-editorial text-6xl sm:text-7xl lg:text-[88px] font-light leading-[1.05] tracking-[-0.02em]">
                    All Work
                  </h2>
                </div>

                <div className="pointer-events-auto mt-8 lg:mt-0 lg:col-start-8 lg:col-span-5">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-2xl border border-white/15 bg-black/55 p-4 backdrop-blur-2xl">
                    {projects.map((p) => (
                      <Link
                        key={p.slug}
                        href={`/work/${p.slug}`}
                        className="rounded-xl border border-white/10 bg-white/[0.04] p-3 transition-colors hover:border-[#584dff] hover:bg-[#584dff]/20"
                      >
                        <p className="truncate text-xs font-medium text-white">
                          {p.name}
                        </p>
                        <p className="mt-1 truncate font-mono-tech text-[10px] text-white/50">
                          {p.shortTag}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* PROJECT HOVER TAKEOVERS */}
            {activeProject && (
              <motion.div
                key={activeProject.slug}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full"
              >
                {/* layoutType1: Compact bottom-right card leaving center sculpture unobstructed */}
                {activeProject.layoutVariant === "layoutType1" && (
                  <div className="relative h-full w-full lg:grid lg:grid-cols-12 lg:gap-6">
                    <p className="text-[16px] leading-[1.4] tracking-[-0.01em] text-[#cac5ca] lg:col-start-6 lg:col-span-3 lg:pt-[14vh]">
                      {activeProject.summary}
                    </p>

                    <h2 className="mt-8 font-editorial text-6xl sm:text-7xl lg:text-[88px] font-light leading-[1.08] tracking-[-0.02em] lg:absolute lg:left-[16.666%] lg:top-[52%] lg:mt-0 lg:-translate-y-1/2">
                      {activeProject.name}
                    </h2>

                    <div className="mt-4 space-y-1 text-[15px] leading-[1.45] text-white/75 lg:absolute lg:left-[52%] lg:top-[68%] lg:mt-0 lg:max-w-[220px]">
                      {activeProject.disciplines.map((d) => (
                        <p key={d}>{d}</p>
                      ))}
                    </div>

                    <div className="mt-8 lg:mt-0 lg:absolute lg:bottom-6 lg:right-0 lg:w-[25%] lg:h-[46vh] flex flex-col justify-end">
                      <div className="h-64 lg:h-full w-full">
                        <HoverPreviewCard project={activeProject} />
                      </div>
                    </div>
                  </div>
                )}

                {/* layoutType2: Compact top-right card, stacked left disciplines, zero collision */}
                {activeProject.layoutVariant === "layoutType2" && (
                  <div className="relative h-full w-full">
                    <div className="space-y-1 text-[15px] leading-[1.45] text-white/75 lg:absolute lg:left-[22%] lg:top-[15vh] lg:max-w-[240px]">
                      {activeProject.disciplines.map((d) => (
                        <p key={d}>{d}</p>
                      ))}
                    </div>

                    <div className="mt-6 h-60 lg:mt-0 lg:absolute lg:top-[11vh] lg:right-0 lg:w-[27%] lg:h-[42vh]">
                      <HoverPreviewCard project={activeProject} />
                    </div>

                    <h2 className="mt-8 font-editorial text-6xl sm:text-7xl lg:text-[88px] font-light leading-[1.08] tracking-[-0.02em] lg:absolute lg:left-[26%] lg:top-[68%] lg:mt-0">
                      {activeProject.name}
                    </h2>

                    <p className="mt-4 max-w-[260px] text-[15px] leading-[1.4] tracking-[-0.01em] text-[#cac5ca] lg:absolute lg:bottom-10 lg:right-0">
                      {activeProject.summary}
                    </p>
                  </div>
                )}

                {/* layoutType3: Compact bottom-left card, sculpture offset right */}
                {activeProject.layoutVariant === "layoutType3" && (
                  <div className="relative h-full w-full">
                    <p className="max-w-[260px] text-[16px] leading-[1.4] tracking-[-0.01em] text-[#cac5ca] lg:absolute lg:left-[28%] lg:top-[15vh]">
                      {activeProject.summary}
                    </p>

                    <div className="mt-8 h-64 lg:mt-0 lg:absolute lg:bottom-8 lg:left-[16%] lg:w-[26%] lg:h-[44vh]">
                      <HoverPreviewCard project={activeProject} />
                    </div>

                    <h2 className="mt-8 font-editorial text-6xl sm:text-7xl lg:text-[88px] font-light leading-[1.08] tracking-[-0.02em] lg:absolute lg:left-[56%] lg:top-[48%] lg:mt-0">
                      {activeProject.name}
                    </h2>

                    <div className="mt-4 space-y-1 text-[15px] leading-[1.45] text-white/75 lg:absolute lg:left-[56%] lg:top-[76%] lg:mt-0">
                      {activeProject.disciplines.map((d) => (
                        <p key={d}>{d}</p>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </>
  );
}
