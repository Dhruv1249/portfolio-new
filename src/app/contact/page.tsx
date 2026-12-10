"use client";

import React, { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { Footer } from "@/components/Footer";

export default function ContactPage() {
  const { profile } = usePortfolio();
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio inquiry from ${name || "Visitor"}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\n${message}`
    );
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-transparent text-[var(--fg)]">
      <main className="mx-auto max-w-[1520px] px-5 pt-32 pb-24 md:px-10 md:pt-40">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
          {/* Left: Direct Details */}
          <div className="lg:col-span-6">
            <p className="mb-4 font-mono-tech text-xs uppercase tracking-widest text-[var(--text-subtle)]">
              Get in Touch
            </p>
            <h1 className="font-editorial text-5xl sm:text-7xl md:text-8xl font-light leading-[0.95]">
              Let&apos;s build something ambitious
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-[var(--text-regular)]">
              Open to software engineering, systems, cloud/DevOps, and AI engineering roles or interesting technical collaborations.
            </p>

            <div className="mt-10 space-y-4 border-t border-[var(--border-subtle)] pt-8">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${profile.email}`}
                  className="font-editorial text-2xl sm:text-3xl hover:text-[#584dff] transition-colors"
                >
                  {profile.email}
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-xs text-[var(--text-regular)] hover:text-[var(--fg)] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap gap-4 pt-2 text-sm text-[var(--text-regular)]">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[var(--fg)]"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[var(--fg)]"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right: Minimalist Form */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/82 backdrop-blur-xl p-6 sm:p-8 space-y-6"
            >
              <div>
                <label className="block font-mono-tech text-xs uppercase tracking-wider text-[var(--text-subtle)]">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)]/85 px-4 py-3 text-sm text-[var(--fg)] outline-none focus:border-[#584dff]"
                />
              </div>

              <div>
                <label className="block font-mono-tech text-xs uppercase tracking-wider text-[var(--text-subtle)]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)]/85 px-4 py-3 text-sm text-[var(--fg)] outline-none focus:border-[#584dff]"
                />
              </div>

              <div>
                <label className="block font-mono-tech text-xs uppercase tracking-wider text-[var(--text-subtle)]">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your team, role, or project..."
                  className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)]/85 px-4 py-3 text-sm text-[var(--fg)] outline-none focus:border-[#584dff]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#584dff] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#6a60ff] cursor-pointer"
              >
                <span>{sent ? "Opening email client..." : "Send message"}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
