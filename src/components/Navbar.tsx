"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, Moon, Sun } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";

const STUDIO_ZONES = [
  { code: "KNG", tz: "Asia/Kolkata" },
  { code: "SFO", tz: "America/Los_Angeles" },
  { code: "LDN", tz: "Europe/London" },
  { code: "FRA", tz: "Europe/Berlin" },
];

export function Navbar() {
  const {
    theme,
    toggleTheme,
    menuOpen,
    toggleMenu,
    setMenuOpen,
    scrollToTop,
    profile,
  } = usePortfolio();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [zoneIndex, setZoneIndex] = useState(0);
  const [clockText, setClockText] = useState("KNG 12:00");

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 36;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const updateClock = () => {
      const zone = STUDIO_ZONES[zoneIndex];
      const formatted = new Intl.DateTimeFormat("en-US", {
        timeZone: zone.tz,
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(new Date());
      setClockText(`${zone.code} ${formatted}`);
    };
    updateClock();
    const tick = setInterval(updateClock, 1000 * 15);
    const rotate = setInterval(() => {
      setZoneIndex((i) => (i + 1) % STUDIO_ZONES.length);
    }, 4500);
    return () => {
      clearInterval(tick);
      clearInterval(rotate);
    };
  }, [zoneIndex]);

  const isHome = pathname === "/";
  const isCapsule = !isHome && scrolled && !menuOpen;

  const navTextClass = menuOpen
    ? "text-white"
    : isHome
      ? "text-white"
      : "text-[var(--fg)]";

  const pillSurfaceClass = menuOpen
    ? "bg-white/[0.10] border-white/15 text-white hover:bg-white/[0.18] backdrop-blur-[14px]"
    : isHome
      ? "bg-[rgba(185,185,185,0.2)] border-transparent text-white hover:bg-white/28 backdrop-blur-[14px]"
      : "bg-[var(--button-bg)] border-[var(--pill-border)] text-[var(--fg)] hover:bg-[var(--button-bg-hover)] backdrop-blur-[14px]";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isCapsule ? "pt-3 px-4" : "pt-0 px-0"
      }`}
    >
      <div
        className={`relative mx-auto flex h-[54px] items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCapsule
            ? "max-w-[645px] rounded-full bg-[rgba(185,185,185,0.28)] px-6 shadow-[0_12px_40px_rgba(0,0,0,0.25)] backdrop-blur-[20px] border border-[var(--pill-border)]"
            : "w-full px-6"
        } ${navTextClass}`}
      >
        {/* Left: Menu / Close pill (Metalab exact 24px height pill) */}
        <button
          type="button"
          onClick={toggleMenu}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className={`flex h-6 items-center gap-1.5 rounded-full border px-4 text-[13px] font-normal leading-none tracking-[-0.01em] transition-all cursor-pointer ${pillSurfaceClass}`}
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
        </button>

        {/* Center: Editorial wordmark absolutely centered */}
        <Link
          href="/"
          onClick={(e) => {
            setMenuOpen(false);
            if (pathname === "/") {
              e.preventDefault();
              scrollToTop();
            }
          }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-editorial text-[26px] font-light tracking-[-0.02em] transition-opacity hover:opacity-75"
        >
          {profile.brand}
        </Link>

        {/* Right: Studio Clock (12px) + Theme Toggle + Mail */}
        <div className="flex items-center gap-2">
          <div
            title="Click to cycle timezone"
            onClick={() => setZoneIndex((i) => (i + 1) % STUDIO_ZONES.length)}
            className="hidden sm:flex items-center px-1.5 text-[12px] font-normal tracking-[-0.01em] opacity-85 hover:opacity-100 cursor-pointer select-none"
          >
            {clockText}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            className={`flex h-6 w-6 items-center justify-center rounded-full border cursor-pointer ${pillSurfaceClass}`}
          >
            {theme === "dark" ? (
              <Sun className="h-3 w-3" />
            ) : (
              <Moon className="h-3 w-3" />
            )}
          </button>

          <Link
            href="/contact"
            onClick={() => setMenuOpen(false)}
            aria-label="Get in touch"
            title="Get in touch"
            className={`flex h-6 w-6 items-center justify-center rounded-full border ${pillSurfaceClass}`}
          >
            <Mail className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </header>
  );
}
