"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Loader2 } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { Footer } from "@/components/Footer";

type SubmitStatus = "idle" | "sending" | "sent" | "error";

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const WEB3FORMS_ACCESS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim() ||
  "3a7e6a25-cf33-465f-ac48-4cecf27a7298";

export default function ContactPage() {
  const { profile } = usePortfolio();
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [botcheck, setBotcheck] = useState(false);

  const isSending = status === "sending";
  const isSent = status === "sent";

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setStatus("error");
      setErrorMsg("Please fill out your name, email address, and message.");
      return;
    }

    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `Portfolio inquiry from ${trimmedName}`,
          from_name: "Dhruv Portfolio Contact",
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
          botcheck,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };

      if (!res.ok || !data.success) {
        setStatus("error");
        setErrorMsg(
          data.message ||
            "Could not send your message. Please try again or email directly."
        );
        return;
      }

      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
      setTimeout(() => setStatus("idle"), 4500);
    } catch {
      setStatus("error");
      setErrorMsg("Network error while sending message. Please try again.");
    }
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
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 sm:px-3 sm:py-1 text-xs transition-all cursor-pointer ${
                    copied
                      ? "border-emerald-500/45 bg-emerald-500/10 text-emerald-400 scale-[1.03]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-regular)] hover:text-[var(--fg)]"
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={copied ? "copied" : "copy"}
                      initial={{ opacity: 0, scale: 0.78, filter: "blur(3px)" }}
                      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, scale: 0.78, filter: "blur(3px)" }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      className="inline-flex items-center gap-1.5"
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
                    </motion.span>
                  </AnimatePresence>
                </button>
              </div>

              <div className="flex flex-wrap gap-4 pt-2 text-sm text-[var(--text-regular)]">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 py-1.5 hover:text-[var(--fg)]"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 py-1.5 hover:text-[var(--fg)]"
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
              <input
                type="checkbox"
                name="botcheck"
                checked={botcheck}
                onChange={(e) => setBotcheck(e.target.checked)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              <div>
                <label className="block font-mono-tech text-xs uppercase tracking-wider text-[var(--text-subtle)]">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  disabled={isSending}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)]/85 px-4 py-3 text-sm text-[var(--fg)] outline-none focus:border-[#584dff] disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-mono-tech text-xs uppercase tracking-wider text-[var(--text-subtle)]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  disabled={isSending}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)]/85 px-4 py-3 text-sm text-[var(--fg)] outline-none focus:border-[#584dff] disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-mono-tech text-xs uppercase tracking-wider text-[var(--text-subtle)]">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  disabled={isSending}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your team, role, or project..."
                  className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)]/85 px-4 py-3 text-sm text-[var(--fg)] outline-none focus:border-[#584dff] disabled:opacity-60"
                />
              </div>

              {status === "error" && errorMsg && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-2.5 text-xs text-red-400"
                >
                  {errorMsg}
                </p>
              )}

              <motion.button
                type="submit"
                disabled={isSending}
                animate={isSent ? { scale: [1, 0.985, 1.015, 1] } : undefined}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium text-white transition-colors cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed ${
                  isSent
                    ? "bg-emerald-600 hover:bg-emerald-500"
                    : "bg-[#584dff] hover:bg-[#6a60ff]"
                }`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={status}
                    initial={{ opacity: 0, scale: 0.85, filter: "blur(3px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, scale: 0.85, filter: "blur(3px)" }}
                    transition={{ duration: 0.16 }}
                    className="inline-flex items-center gap-2"
                  >
                    <span>
                      {isSending
                        ? "Sending..."
                        : isSent
                          ? "Message sent"
                          : "Send message"}
                    </span>
                    {isSending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isSent ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
