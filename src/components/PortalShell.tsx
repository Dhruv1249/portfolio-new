"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { Navbar } from "./Navbar";
import { BasReliefSculpture, ReliefVariant } from "./BasReliefSculpture";

const PRIMARY_NAV = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "Capabilities", href: "/capabilities" },
  { label: "About", href: "/about" },
  { label: "Get in Touch", href: "/contact" },
];

const PROJECT_VARIANTS = new Set<string>([
  "kernel-r",
  "prtracker",
  "calyx",
  "open-overleaf",
  "escom-grid",
  "job-cruiser",
  "ai-marketplace",
  "k8s-lifecycle-controller",
  "varanasi-tours",
  "acer-sense-pro",
]);

function slugSeed(slug?: string): number {
  if (!slug) return 0;
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

export function PortalShell({ children }: { children: React.ReactNode }) {
  const {
    theme,
    menuOpen,
    menuClosing,
    menuScrollY,
    menuDocHeight,
    menuPath,
    setMenuOpen,
    finishClosingMenu,
    closeMenuImmediate,
    scrollToTop,
    projects,
    featuredProjects,
    highlights,
    profile,
  } = usePortfolio();
  const pathname = usePathname();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  if (pathname?.startsWith("/studio")) {
    return <>{children}</>;
  }

  const isHome = pathname === "/";
  const activeSlug = pathname?.startsWith("/work/")
    ? pathname.slice("/work/".length).split("/")[0]
    : undefined;
  const activeCaseProject = activeSlug
    ? projects.find((p) => p.slug === activeSlug)
    : undefined;

  const routeVariant: ReliefVariant =
    pathname === "/work"
      ? "work"
      : activeSlug
        ? PROJECT_VARIANTS.has(activeSlug)
          ? (activeSlug as ReliefVariant)
          : activeCaseProject?.category === "Systems & Rust"
            ? "case-systems"
            : activeCaseProject?.category === "AI & ML"
              ? "case-ai"
              : activeCaseProject?.category === "Cloud & K8s"
                ? "case-cloud"
                : "case-fullstack"
        : pathname === "/capabilities"
          ? "capabilities"
          : pathname === "/about"
            ? "about"
            : "contact";
  const routeSeed = slugSeed(activeSlug);
  const sameRoute = (pathname || "/") === menuPath;
  const portalLocked = (menuOpen || menuClosing) && sameRoute;
  const lockedScrollY = portalLocked ? menuScrollY : 0;

  const visibleHighlights = highlights.filter(
    (h) => !dismissedIds.includes(h.id)
  );

  return (
    <div
      style={
        portalLocked && menuDocHeight > 0
          ? { minHeight: `${menuDocHeight}px` }
          : undefined
      }
      className="relative min-h-screen w-full overflow-x-hidden"
    >
      {/* Persistent Header */}
      <Navbar />

      {/* Always-Dark Menu Backdrop (revealed behind the scaled-down ContentMask portal) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="portal-menu-backdrop"
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-30 overflow-y-auto overscroll-contain touch-pan-y bg-[#050509] text-white px-5 pt-24 pb-12 md:px-10 md:pt-28"
          >
            {/* Permanent Dark-Mode Sculptural Bas-Relief behind Menu Portal */}
            <div className="pointer-events-none fixed inset-0 z-0">
              <BasReliefSculpture
                variant="menu"
                isLight={false}
                subtle={false}
              />
            </div>

            <div className="relative z-10 mx-auto grid max-w-[1520px] grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Left Column: Serif Primary Navigation + Featured Project Pills */}
              <div className="flex flex-col justify-between lg:col-span-4">
                <div>
                  <p className="mb-4 font-mono-tech text-[11px] uppercase tracking-widest text-neutral-400">
                    Navigation
                  </p>
                  <nav className="flex flex-col gap-1">
                    {PRIMARY_NAV.map((item) => {
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={(e) => {
                            if (pathname === item.href) {
                              e.preventDefault();
                              closeMenuImmediate();
                              scrollToTop();
                            } else {
                              setMenuOpen(false);
                            }
                          }}
                          className={`group flex items-baseline gap-3 py-1 font-editorial text-4xl sm:text-5xl md:text-6xl leading-[1.06] transition-colors ${
                            active
                              ? "text-[#7c73ff]"
                              : "text-white hover:text-[#7c73ff]"
                          }`}
                        >
                          <span>{item.label}</span>
                          <ArrowUpRight className="h-5 w-5 opacity-0 -translate-y-1 transition-all group-hover:opacity-100 group-hover:translate-x-0.5" />
                        </Link>
                      );
                    })}
                  </nav>
                </div>

                <div className="mt-10">
                  <p className="mb-3 font-mono-tech text-[11px] uppercase tracking-widest text-neutral-400">
                    Featured Case Studies
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {featuredProjects.map((project) => (
                      <Link
                        key={project.slug}
                        href={`/work/${project.slug}`}
                        onClick={() => setMenuOpen(false)}
                        className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 sm:px-3.5 sm:py-1.5 text-xs font-medium text-neutral-200 backdrop-blur-md transition-colors hover:border-[#584dff] hover:bg-[#584dff] hover:text-white"
                      >
                        {project.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-white/15 pt-5 text-xs text-neutral-400">
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noreferrer"
                    className="py-1.5 hover:text-white"
                  >
                    GitHub
                  </a>
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="py-1.5 hover:text-white"
                  >
                    LinkedIn
                  </a>
                  <a
                    href={`mailto:${profile.email}`}
                    className="py-1.5 hover:text-white"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>

              {/* Center spacer left open for the scaled-down ContentMask page preview on desktop */}
              <div className="hidden lg:block lg:col-span-4" />

              {/* Right Column: Staggered Dismissible Highlight Cards */}
              <div className="flex flex-col items-stretch gap-3 lg:col-span-4 lg:items-end">
                <p className="font-mono-tech text-[11px] uppercase tracking-widest text-neutral-400">
                  Recent Milestones
                </p>
                {visibleHighlights.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 * idx, duration: 0.3 }}
                    className="relative w-full lg:max-w-sm rounded-2xl border border-white/12 bg-white/[0.06] p-4 shadow-lg backdrop-blur-md transition-colors hover:bg-white/[0.09]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setDismissedIds((prev) => [...prev, item.id])
                      }
                      aria-label={`Dismiss ${item.title}`}
                      className="absolute top-2.5 right-2.5 rounded-full p-2 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="block pr-6"
                    >
                      <span className="inline-block rounded-full bg-[#584dff]/20 px-2.5 py-0.5 font-mono-tech text-[10px] font-medium text-[#9c94ff]">
                        {item.badge}
                      </span>
                      <h4 className="mt-2 text-sm font-medium leading-snug text-white">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs text-neutral-400">
                        {item.subtitle}
                      </p>
                    </Link>
                  </motion.div>
                ))}
                {visibleHighlights.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setDismissedIds([])}
                    className="rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs text-neutral-200 hover:border-white/40 cursor-pointer"
                  >
                    Restore milestone cards
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Page Content Container — shows a tall vertical full-page portal preview while menu is open */}
      <motion.div
        animate={
          menuOpen
            ? {
                scale: 0.335,
                y: isHome ? "18vh" : "9vh",
                borderRadius: "24px",
                boxShadow: "0 40px 100px rgba(0, 0, 0, 0.78)",
              }
            : {
                scale: 1,
                y: "0vh",
                borderRadius: "0px",
                boxShadow: "0 0px 0px rgba(0, 0, 0, 0)",
              }
        }
        style={
          menuOpen || portalLocked
            ? undefined
            : { transform: "none", boxShadow: "none" }
        }
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        onAnimationComplete={() => {
          if (!menuOpen && menuClosing) {
            finishClosingMenu();
          }
        }}
        onClick={() => {
          if (menuOpen) setMenuOpen(false);
        }}
        className={`${
          portalLocked
            ? `fixed inset-0 z-40 w-full origin-top overflow-hidden bg-[var(--bg)] ${
                isHome ? "h-screen" : "h-[225vh]"
              }`
            : "relative z-40 min-h-screen w-full origin-top bg-[var(--bg)]"
        } ${
          menuOpen
            ? "max-lg:pointer-events-none max-lg:opacity-0 cursor-pointer ring-1 ring-white/20 pointer-events-auto"
            : ""
        }`}
      >
        {!isHome && (
          <div className="pointer-events-none fixed inset-0 z-0">
            <BasReliefSculpture
              variant={routeVariant}
              accentColor={activeCaseProject?.shaderColors.primary}
              seed={routeSeed}
              isLight={theme === "light"}
              subtle
              paused={menuOpen}
              trackScroll
              forcedScrollY={portalLocked ? lockedScrollY : undefined}
            />
          </div>
        )}
        <div
          style={
            portalLocked && lockedScrollY > 0
              ? { transform: `translateY(-${lockedScrollY}px)` }
              : undefined
          }
          className={
            menuOpen
              ? "relative z-10 pointer-events-none select-none"
              : "relative z-10"
          }
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
}
