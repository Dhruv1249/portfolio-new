"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import {
  FEATURED_PROJECTS as FALLBACK_FEATURED,
  HIGHLIGHTS as FALLBACK_HIGHLIGHTS,
  PROFILE as FALLBACK_PROFILE,
  PROJECTS as FALLBACK_PROJECTS,
  HighlightNotification,
  ProjectItem,
} from "@/data/portfolio";
import type { ProfileData } from "@/sanity/lib/queries";

type Theme = "dark" | "light";
type PortalPhase = "closed" | "open" | "closing";

interface PortalMenuState {
  phase: PortalPhase;
  scrollY: number;
  docHeight: number;
  path: string;
}

interface PortfolioContextValue {
  theme: Theme;
  toggleTheme: () => void;
  menuOpen: boolean;
  menuClosing: boolean;
  menuScrollY: number;
  menuDocHeight: number;
  menuPath: string;
  setMenuOpen: (open: boolean) => void;
  finishClosingMenu: () => void;
  closeMenuImmediate: () => void;
  toggleMenu: () => void;
  scrollToTop: () => void;
  projects: ProjectItem[];
  featuredProjects: ProjectItem[];
  highlights: HighlightNotification[];
  profile: ProfileData;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

const THEME_STORAGE_KEY = "portfolio-theme";
const THEME_EVENT = "portfolio-theme-change";

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot(): Theme {
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  return saved === "light" ? "light" : "dark";
}

function getServerThemeSnapshot(): Theme {
  return "dark";
}

export function PortfolioProvider({
  children,
  initialProjects,
  initialHighlights,
  initialProfile,
}: {
  children: React.ReactNode;
  initialProjects?: ProjectItem[];
  initialHighlights?: HighlightNotification[];
  initialProfile?: ProfileData;
}) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const isStudio = pathname?.startsWith("/studio");

  const projects = initialProjects?.length ? initialProjects : FALLBACK_PROJECTS;
  const featuredProjects = initialProjects?.length
    ? initialProjects.filter((p) => p.featured)
    : FALLBACK_FEATURED;
  const highlights = initialHighlights?.length
    ? initialHighlights
    : FALLBACK_HIGHLIGHTS;
  const profile = initialProfile || FALLBACK_PROFILE;

  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );
  const [portalState, setPortalState] = useState<PortalMenuState>({
    phase: "closed",
    scrollY: 0,
    docHeight: 0,
    path: "/",
  });
  const menuOpen = portalState.phase === "open";
  const menuClosing = portalState.phase === "closing";

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
    document.documentElement.setAttribute("data-theme", next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const setMenuOpen = (open: boolean) => {
    if (open) {
      setPortalState({
        phase: "open",
        scrollY: typeof window !== "undefined" ? window.scrollY : 0,
        docHeight:
          typeof document !== "undefined"
            ? document.documentElement.scrollHeight
            : 0,
        path: pathname || "/",
      });
    } else {
      setPortalState((prev) =>
        prev.phase === "closed" ? prev : { ...prev, phase: "closing" }
      );
    }
  };

  const finishClosingMenu = () => {
    setPortalState((prev) =>
      prev.phase === "closing" ? { ...prev, phase: "closed" } : prev
    );
  };

  const closeMenuImmediate = () => {
    setPortalState({
      phase: "closed",
      scrollY: 0,
      docHeight: 0,
      path: pathname || "/",
    });
  };

  const toggleMenu = () => setMenuOpen(!menuOpen);

  const scrollToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.0 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Lenis inertial smooth scrolling (disabled inside /studio so Sanity Studio panels scroll natively)
  useEffect(() => {
    if (isStudio) return;

    const lenis = new Lenis({
      lerp: 0.28,
      smoothWheel: true,
      wheelMultiplier: 1.05,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    const onVisChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        rafId = requestAnimationFrame(raf);
      }
    };
    document.addEventListener("visibilitychange", onVisChange);
    if (!document.hidden) {
      rafId = requestAnimationFrame(raf);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisChange);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isStudio]);

  // Pause Lenis inertial scroll while menu portal is open so underlying scroll stays locked
  useEffect(() => {
    if (!lenisRef.current) return;
    if (menuOpen) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [menuOpen]);

  useEffect(() => {
    if (isStudio) return;
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, isStudio]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuOpen) {
        setPortalState((prev) =>
          prev.phase === "open" ? { ...prev, phase: "closing" } : prev
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <PortfolioContext.Provider
      value={{
        theme,
        toggleTheme,
        menuOpen,
        menuClosing,
        menuScrollY: portalState.scrollY,
        menuDocHeight: portalState.docHeight,
        menuPath: portalState.path,
        setMenuOpen,
        finishClosingMenu,
        closeMenuImmediate,
        toggleMenu,
        scrollToTop,
        projects,
        featuredProjects,
        highlights,
        profile,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used inside PortfolioProvider");
  }
  return ctx;
}
