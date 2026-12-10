"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { Navbar } from "./Navbar";

const PRIMARY_NAV = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "Capabilities", href: "/capabilities" },
  { label: "About", href: "/about" },
  { label: "Get in Touch", href: "/contact" },
];

export function PortalShell({ children }: { children: React.ReactNode }) {
  const {
    menuOpen,
    menuClosing,
    menuScrollY,
    menuDocHeight,
    menuPath,
    setMenuOpen,
    finishClosingMenu,
    closeMenuImmediate,
    scrollToTop,
    featuredProjects,
    highlights,
    profile,
  } = usePortfolio();
  const pathname = usePathname();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  if (pathname?.startsWith("/studio")) {
    return <>{children}</>;
  }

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

      {/* Light Menu Backdrop (revealed behind the scaled-down ContentMask portal) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="portal-menu-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-30 overflow-y-auto bg-[#f3f4f6] text-black px-5 pt-24 pb-10 md:px-10 md:pt-28"
          >
            <div className="mx-auto grid max-w-[1520px] grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Left Column: Serif Primary Navigation + Featured Project Pills */}
              <div className="flex flex-col justify-between lg:col-span-4">
                <div>
                  <p className="mb-4 font-mono-tech text-[11px] uppercase tracking-widest text-neutral-500">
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
                          className={`group flex items-baseline gap-3 font-editorial text-4xl sm:text-5xl md:text-6xl leading-[1.06] transition-colors ${
                            active
                              ? "text-[#584dff]"
                              : "text-neutral-900 hover:text-[#584dff]"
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
                  <p className="mb-3 font-mono-tech text-[11px] uppercase tracking-widest text-neutral-500">
                    Featured Case Studies
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {featuredProjects.map((project) => (
                      <Link
                        key={project.slug}
                        href={`/work/${project.slug}`}
                        onClick={() => setMenuOpen(false)}
                        className="rounded-full border border-neutral-300 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-neutral-800 transition-colors hover:border-[#584dff] hover:bg-[#584dff] hover:text-white"
                      >
                        {project.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-neutral-300 pt-5 text-xs text-neutral-600">
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-black"
                  >
                    GitHub
                  </a>
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-black"
                  >
                    LinkedIn
                  </a>
                  <a
                    href={`mailto:${profile.email}`}
                    className="hover:text-black"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>

              {/* Center spacer left open for the scaled-down ContentMask page preview on desktop */}
              <div className="hidden lg:block lg:col-span-4" />

              {/* Right Column: Staggered Dismissible Highlight Cards */}
              <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
                <p className="font-mono-tech text-[11px] uppercase tracking-widest text-neutral-500">
                  Recent Milestones
                </p>
                {visibleHighlights.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 * idx, duration: 0.3 }}
                    className="relative w-full max-w-sm rounded-2xl border border-black/10 bg-white/85 p-4 shadow-sm backdrop-blur-md transition-shadow hover:shadow-md"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setDismissedIds((prev) => [...prev, item.id])
                      }
                      aria-label={`Dismiss ${item.title}`}
                      className="absolute top-3 right-3 rounded-full p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-black cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="block pr-6"
                    >
                      <span className="inline-block rounded-full bg-[#584dff]/10 px-2.5 py-0.5 font-mono-tech text-[10px] font-medium text-[#584dff]">
                        {item.badge}
                      </span>
                      <h4 className="mt-2 text-sm font-medium leading-snug text-neutral-900">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs text-neutral-600">
                        {item.subtitle}
                      </p>
                    </Link>
                  </motion.div>
                ))}
                {visibleHighlights.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setDismissedIds([])}
                    className="rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs text-neutral-700 hover:border-black cursor-pointer"
                  >
                    Restore milestone cards
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Page Content Container — locks to a 100vh snapshot at current scrollY while menu is open */}
      <motion.div
        animate={
          menuOpen
            ? {
                scale: 0.28,
                y: "12vh",
                borderRadius: "28px",
                boxShadow: "0 35px 80px rgba(0, 0, 0, 0.35)",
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
            ? "fixed inset-0 z-40 h-screen w-full origin-top overflow-hidden bg-[var(--bg)]"
            : "relative z-40 min-h-screen w-full origin-top bg-[var(--bg)]"
        } ${
          menuOpen
            ? "max-lg:pointer-events-none max-lg:opacity-0 cursor-pointer ring-1 ring-black/15 pointer-events-auto"
            : ""
        }`}
      >
        <div
          style={
            portalLocked && lockedScrollY > 0
              ? { transform: `translateY(-${lockedScrollY}px)` }
              : undefined
          }
          className={menuOpen ? "pointer-events-none select-none" : ""}
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
}
