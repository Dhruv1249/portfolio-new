"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { ShaderBackdrop } from "./ShaderBackdrop";

const CTA_ROWS = [
  {
    label: "Explore selected work",
    href: "/work",
  },
  {
    label: "Capabilities & craft",
    href: "/capabilities",
  },
  {
    label: "Just say hello",
    href: "/contact",
  },
];

export function Footer() {
  const pathname = usePathname();
  const { scrollToTop, profile } = usePortfolio();

  const handleSameRouteClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (pathname === href) {
      e.preventDefault();
      scrollToTop();
    }
  };

  return (
    <footer className="relative overflow-hidden bg-black text-white">
      <ShaderBackdrop
        primaryColor={[0.345, 0.302, 1.0]}
        secondaryColor={[0.063, 0.0, 0.216]}
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Top 600px Section matching Metalab Footer_topContainer */}
        <div className="grid min-h-[520px] lg:min-h-[600px] grid-cols-1 content-center gap-10 px-6 py-20 lg:grid-cols-6 lg:gap-10">
          <div className="lg:col-span-3 flex items-center">
            <h2 className="font-editorial text-5xl sm:text-7xl lg:text-[88px] font-light leading-[1.06] tracking-[-0.02em]">
              How can we build together?
            </h2>
          </div>

          <div className="lg:col-span-2 lg:col-start-4 flex flex-col justify-center">
            {CTA_ROWS.map((row, idx) => (
              <Link
                key={row.href}
                href={row.href}
                onClick={(e) => handleSameRouteClick(e, row.href)}
                className={`group flex items-center justify-between px-1 py-6 text-[16px] leading-[2] tracking-[-0.01em] transition-colors border-b border-white/30 hover:border-white ${
                  idx === 0 ? "border-t" : ""
                }`}
              >
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  {row.label}
                </span>
                <ArrowUpRight className="h-4 w-4 text-white/70 transition-all duration-300 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom 174px Columns matching Metalab Footer_bottomColumns */}
        <div className="grid grid-cols-2 gap-6 px-6 pt-12 pb-6 text-[13px] text-white/70 sm:grid-cols-6">
          <div className="space-y-2">
            <p className="font-mono-tech text-[11px] uppercase tracking-widest text-white/40">
              Socials
            </p>
            <ul className="space-y-2">
              <li>
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-mono-tech text-[11px] uppercase tracking-widest text-white/40">
              Explore
            </p>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/work"
                  onClick={(e) => handleSameRouteClick(e, "/work")}
                  className="hover:text-white transition-colors"
                >
                  Work
                </Link>
              </li>
              <li>
                <Link
                  href="/capabilities"
                  onClick={(e) => handleSameRouteClick(e, "/capabilities")}
                  className="hover:text-white transition-colors"
                >
                  Capabilities
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  onClick={(e) => handleSameRouteClick(e, "/about")}
                  className="hover:text-white transition-colors"
                >
                  About
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-mono-tech text-[11px] uppercase tracking-widest text-white/40">
              Contact
            </p>
            <ul className="space-y-2">
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  className="hover:text-white transition-colors"
                >
                  {profile.email}
                </a>
              </li>
              <li className="text-white/45">© 2026 {profile.name}</li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
