"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { ShaderBackdrop } from "./ShaderBackdrop";

const CTA_ROWS = [
  {
    index: "01",
    label: "Explore selected work",
    href: "/work",
  },
  {
    index: "02",
    label: "Capabilities & craft",
    href: "/capabilities",
  },
  {
    index: "03",
    label: "About & experience",
    href: "/about",
  },
  {
    index: "04",
    label: "Just say hello",
    href: "/contact",
  },
];

function SlotRollLabel({ text }: { text: string }) {
  return (
    <span className="relative inline-flex overflow-hidden leading-[1.35]">
      <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
        {text}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 inline-block translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
      >
        {text}
      </span>
    </span>
  );
}

export function Footer() {
  const pathname = usePathname();
  const { theme, scrollToTop, profile } = usePortfolio();
  const isLight = theme === "light";
  const footerRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [istTime, setIstTime] = useState("—");

  useEffect(() => {
    const update = () => {
      setIstTime(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Kolkata",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).format(new Date())
      );
    };
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, []);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], [48, 0]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [0.35, 1]);

  const handleSameRouteClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (pathname === href) {
      e.preventDefault();
      scrollToTop();
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <footer
      ref={footerRef}
      className={`relative overflow-hidden border-t transition-colors duration-300 ${
        isLight
          ? "border-black/15 bg-[#d5d8e0] text-[#0b0b12]"
          : "border-white/15 bg-[#050509] text-white"
      }`}
    >
      <ShaderBackdrop
        primaryColor={[0.345, 0.302, 1.0]}
        secondaryColor={isLight ? [0.72, 0.75, 0.84] : [0.04, 0.01, 0.16]}
        className={isLight ? "opacity-15" : "opacity-42"}
      />

      {isLight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#dcdfe6]/85 via-[#d3d6df]/75 to-[#c8ccd6]/85"
        />
      )}

      {/* Crisp ICOMAT-style corner registration dots */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-4 left-6 z-10 h-1.5 w-1.5 ${
          isLight ? "bg-black/35" : "bg-white/35"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-4 right-6 z-10 h-1.5 w-1.5 ${
          isLight ? "bg-black/35" : "bg-white/35"
        }`}
      />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto max-w-[1440px] px-6 pt-20 pb-10"
      >
        {/* Top Interactive Split Section */}
        <div className="grid grid-cols-1 gap-12 pb-16 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6 space-y-6">
            <p
              className={`font-mono-tech text-[11px] uppercase tracking-widest ${
                isLight ? "text-[#3d3c47]" : "text-white/45"
              }`}
            >
              Open for Systems · Cloud · AI Engineering
            </p>
            <h2 className="font-editorial text-5xl sm:text-6xl lg:text-[74px] font-light leading-[1.03] tracking-[-0.025em]">
              How can we{" "}
              <span className={isLight ? "text-[#4a4956]" : "text-white/45"}>
                build together?
              </span>
            </h2>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={copyEmail}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 sm:py-2 font-mono-tech text-xs transition-all cursor-pointer ${
                  copied
                    ? isLight
                      ? "border-emerald-600/50 bg-emerald-600/15 text-emerald-800"
                      : "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                    : isLight
                      ? "border-black/20 bg-white/65 text-[#14141d] hover:border-black/45 hover:bg-white"
                      : "border-white/18 bg-white/[0.06] text-white/85 hover:border-white/40 hover:bg-white/[0.12]"
                }`}
              >
                {copied ? (
                  <>
                    <Check
                      className={`h-3.5 w-3.5 ${
                        isLight ? "text-emerald-700" : "text-emerald-400"
                      }`}
                    />
                    <span>Copied {profile.email}</span>
                  </>
                ) : (
                  <>
                    <Copy
                      className={`h-3.5 w-3.5 ${
                        isLight ? "text-black/55" : "text-white/60"
                      }`}
                    />
                    <span>{profile.email}</span>
                  </>
                )}
              </button>

              <Link
                href="/contact"
                onClick={(e) => handleSameRouteClick(e, "/contact")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#584dff] px-4 py-2.5 sm:py-2 text-xs font-medium text-white transition-colors hover:bg-[#6a60ff]"
              >
                <span>Start a conversation</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <div
              className={`divide-y border-t border-b ${
                isLight
                  ? "divide-black/15 border-black/15"
                  : "divide-white/15 border-white/15"
              }`}
            >
              {CTA_ROWS.map((row) => (
                <Link
                  key={row.href}
                  href={row.href}
                  onClick={(e) => handleSameRouteClick(e, row.href)}
                  className={`group flex items-center justify-between py-4 text-[15px] tracking-[-0.01em] transition-colors ${
                    isLight
                      ? "text-[#1a1a24] hover:text-black"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3.5">
                    <span className="font-mono-tech text-[11px] text-[#584dff]">
                      {row.index}
                    </span>
                    <SlotRollLabel text={row.label} />
                  </span>
                  <ArrowUpRight
                    className={`h-4 w-4 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                      isLight
                        ? "text-black/45 group-hover:text-black"
                        : "text-white/45 group-hover:text-white"
                    }`}
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Clean Hairline Bottom Studio Strip */}
        <div
          className={`grid grid-cols-2 gap-6 border-t pt-8 text-xs sm:grid-cols-4 md:items-center ${
            isLight
              ? "border-black/15 text-[#2b2b36]"
              : "border-white/15 text-white/60"
          }`}
        >
          <div>
            <Link
              href="/"
              onClick={(e) => handleSameRouteClick(e, "/")}
              className={`font-editorial text-2xl font-light transition-opacity hover:opacity-75 ${
                isLight ? "text-[#0b0b12]" : "text-white"
              }`}
            >
              {profile.brand}
            </Link>
          </div>

          <div className="flex items-center gap-5">
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className={`group inline-flex py-1.5 sm:py-0 transition-colors ${
                isLight ? "hover:text-black" : "hover:text-white"
              }`}
            >
              <SlotRollLabel text="GitHub" />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className={`group inline-flex py-1.5 sm:py-0 transition-colors ${
                isLight ? "hover:text-black" : "hover:text-white"
              }`}
            >
              <SlotRollLabel text="LinkedIn" />
            </a>
          </div>

          <div
            className={`font-mono-tech text-[11px] uppercase tracking-wider ${
              isLight ? "text-[#424250]" : "text-white/45"
            }`}
          >
            Kangra, IN · {istTime}
          </div>

          <div
            className={`sm:text-right ${
              isLight ? "text-[#424250]" : "text-white/45"
            }`}
          >
            © 2026 {profile.name}
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
