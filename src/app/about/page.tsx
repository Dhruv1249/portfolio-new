"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { ScrollFadeText } from "@/components/ScrollReveal";
import { Footer } from "@/components/Footer";

export default function AboutPage() {
  const { profile } = usePortfolio();
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <main className="mx-auto max-w-[1520px] px-5 pt-32 pb-24 md:px-10 md:pt-40">
        {/* Hero */}
        <div className="max-w-4xl">
          <p className="mb-4 font-mono-tech text-xs uppercase tracking-widest text-[var(--text-subtle)]">
            About · {profile.location}
          </p>
          <h1 className="font-editorial text-5xl sm:text-7xl md:text-8xl font-light leading-[0.95]">
            Engineer across kernels, clusters, and human interfaces
          </h1>
          <p className="mt-8 text-xl md:text-2xl leading-relaxed text-[var(--text-regular)]">
            I&apos;m {profile.name}, a Computer Science undergraduate at {profile.education.institution} ({profile.education.period}, CGPA {profile.education.cgpa}). I enjoy going all the way down the stack—from x86_64 assembly and Rust memory allocators to Kubernetes operators, multi-model AI pipelines, and thoughtful web products.
          </p>
        </div>

        {/* Experience */}
        <ScrollFadeText className="mt-24 border-t border-[var(--border-subtle)] pt-12">
          <p className="mb-8 font-mono-tech text-xs uppercase tracking-widest text-[var(--text-subtle)]">
            Experience
          </p>
          {profile.experience.map((exp) => (
            <div
              key={exp.role}
              className="grid grid-cols-1 gap-6 md:grid-cols-12"
            >
              <div className="md:col-span-4">
                <h2 className="font-editorial text-3xl font-light">{exp.role}</h2>
                <p className="mt-1 text-sm text-[var(--text-regular)]">
                  {exp.company}
                </p>
                <p className="mt-1 font-mono-tech text-xs text-[var(--text-subtle)]">
                  {exp.period}
                </p>
                {exp.liveUrl && (
                  <a
                    href={exp.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs text-[#584dff] hover:underline"
                  >
                    <span>Visit live deployment</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
              <div className="md:col-span-8">
                <ul className="space-y-3 text-base leading-relaxed text-[var(--text-regular)]">
                  {exp.highlights.map((h) => (
                    <li
                      key={h}
                      className="border-b border-[var(--border-subtle)]/60 pb-3"
                    >
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </ScrollFadeText>

        {/* Honors & Certifications */}
        <ScrollFadeText className="mt-20 border-t border-[var(--border-subtle)] pt-12">
          <p className="mb-8 font-mono-tech text-xs uppercase tracking-widest text-[var(--text-subtle)]">
            Honors &amp; Certifications
          </p>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {profile.honors.map((honor) => (
              <div
                key={honor.title}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-6"
              >
                <span className="font-mono-tech text-xs text-[#584dff]">
                  {honor.date}
                </span>
                <h3 className="mt-2 font-editorial text-2xl md:text-3xl font-light">
                  {honor.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-regular)]">
                  {honor.detail}
                </p>
              </div>
            ))}
          </div>
        </ScrollFadeText>

        {/* Open Source Contributions */}
        <ScrollFadeText className="mt-20 border-t border-[var(--border-subtle)] pt-12">
          <p className="mb-8 font-mono-tech text-xs uppercase tracking-widest text-[var(--text-subtle)]">
            Open Source Contributions
          </p>
          <div className="divide-y divide-[var(--border-subtle)]">
            {profile.openSource.map((oss) => (
              <div
                key={oss.repo}
                className="grid grid-cols-1 gap-4 py-6 md:grid-cols-12 md:items-baseline"
              >
                <div className="md:col-span-4">
                  <p className="font-mono-tech text-sm font-medium text-[var(--fg)]">
                    {oss.repo}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-subtle)]">
                    {oss.role}
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-regular)] md:col-span-8">
                  {oss.detail}
                </p>
              </div>
            ))}
          </div>
        </ScrollFadeText>

        <div className="mt-16">
          <Link
            href="/work"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-5 py-2.5 text-xs font-medium hover:border-[#584dff] hover:bg-[#584dff] hover:text-white transition-colors"
          >
            <span>Browse all projects</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
