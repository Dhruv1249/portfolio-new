"use client";

import React from "react";
import { ProjectItem } from "@/data/portfolio";

export function ProjectMockup({
  type,
  compact = false,
}: {
  type: ProjectItem["mockupType"];
  compact?: boolean;
}) {
  const frameClass = compact
    ? "rounded-2xl border border-white/15 bg-[#0a0a0d]/85 backdrop-blur-xl p-4 shadow-2xl text-white"
    : "rounded-2xl border border-[var(--border-subtle)] bg-[#0a0a0d]/95 p-6 shadow-2xl text-white";

  switch (type) {
    case "kernel":
      return (
        <div className={frameClass}>
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="font-mono-tech text-[11px] uppercase tracking-wider text-white/60">
              qemu-system-x86_64 :: kernel-r
            </span>
            <span className="rounded-full bg-[#584dff]/25 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#a7a1ff]">
              RING 3 ISOLATED
            </span>
          </div>
          <div className="space-y-1.5 font-mono-tech text-xs leading-relaxed text-white/80">
            <p className="text-emerald-400">[BOOT] Multiboot2 direct map expanded (2 MiB pages)</p>
            <p>[SCHED] EEVDF + BORE Red-Black Tree FFI · O(log N)</p>
            <p>[MEM] Slab (8B..2048B) + Buddy (11-order) · 10 TiB heap</p>
            <p className="text-[#a7a1ff]">[STRESS] 500,000 threads reaped · 0 bytes leaked</p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {["0xFFFF_8000", "1 kHz APIC", "#PF -> CR2"].map((tag) => (
              <div
                key={tag}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-center font-mono-tech text-[11px] text-white/75"
              >
                {tag}
              </div>
            ))}
          </div>
        </div>
      );

    case "prtracker":
      return (
        <div className={frameClass}>
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="font-mono-tech text-[11px] text-white/60">
              K3s Cluster · OCI Primary / AWS Failover
            </span>
            <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 font-mono-tech text-[10px] text-amber-300">
              HITL GATE ACTIVE
            </span>
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <span className="text-white/85">Tripartite Diff Review (Mistral devstral)</span>
              <span className="font-mono-tech text-emerald-400">LOW RISK</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#584dff]/40 bg-[#584dff]/15 px-3 py-2">
              <span className="text-white">Tool Call: merge_pr(#412)</span>
              <span className="rounded-md bg-white px-2 py-0.5 font-mono-tech text-[10px] font-medium text-black">
                Approve
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-white/55 font-mono-tech">
              <span>AES-256-GCM Tokens</span>
              <span>Traefik + Let&apos;s Encrypt</span>
            </div>
          </div>
        </div>
      );

    case "calyx":
      return (
        <div className={frameClass}>
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="font-mono-tech text-[11px] text-white/60">
              NASA SPACE APPS · GLOBAL HONOREE
            </span>
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono-tech text-[10px] text-emerald-300">
              TOP 23 / 11,500+
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="font-mono-tech text-[10px] text-white/50">BIOME RASTER</p>
              <p className="mt-1 font-medium text-white">Köppen-Geiger Cwa</p>
              <p className="mt-0.5 text-[11px] text-emerald-300">500 Monte Carlo pts</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="font-mono-tech text-[10px] text-white/50">PHENOPHASE</p>
              <p className="mt-1 font-medium text-white">Early Bloom (-4d)</p>
              <p className="mt-0.5 text-[11px] text-white/65">900+ species corpus</p>
            </div>
          </div>
          <div className="mt-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono-tech text-[11px] text-white/75">
            MERRA-2 + ERA5 (24 GB) → 5-Stage XGBoost GPU Ensemble
          </div>
        </div>
      );

    case "overleaf":
      return (
        <div className={frameClass}>
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="font-mono-tech text-[11px] text-white/60">
              Open Overleaf · Monaco + TexLab LSP
            </span>
            <span className="rounded-full bg-[#584dff]/25 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#a7a1ff]">
              20 MCP TOOLS
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 font-mono-tech text-[11px]">
            <div className="rounded-xl border border-white/10 bg-black/50 p-3 text-white/75">
              <p className="text-[#a7a1ff]">\section&#123;Architecture&#125;</p>
              <p className="mt-1 text-emerald-400">+ \item Zero-DB GitHub sync</p>
              <p className="text-rose-400">- \item Legacy polling</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/95 p-3 text-black">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                Live PDF Preview
              </p>
              <p className="mt-1 font-serif text-xs font-semibold">
                1. System Architecture
              </p>
              <p className="mt-1 text-[10px] leading-snug text-neutral-600">
                Compiled in 420ms via unsaved buffer override.
              </p>
            </div>
          </div>
        </div>
      );

    case "escom":
      return (
        <div className={frameClass}>
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="font-mono-tech text-[11px] text-white/60">
              Actix-web + Tokio · 35,000 Poles
            </span>
            <span className="rounded-full bg-sky-500/20 px-2.5 py-0.5 font-mono-tech text-[10px] text-sky-300">
              500 MSG/SEC
            </span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <span>Feeder F-14 → Boundary Edge Span</span>
              <span className="font-mono-tech text-sky-300">COLLAPSED (1x)</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <span>Dead Sensor Suppression</span>
              <span className="font-mono-tech text-emerald-400">VERIFIED LIVE</span>
            </div>
            <p className="font-mono-tech text-[11px] text-white/55">
              Modified Prim&apos;s MST · Telemetry-verified closure
            </p>
          </div>
        </div>
      );

    case "jobcruiser":
      return (
        <div className={frameClass}>
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="font-mono-tech text-[11px] text-white/60">
              Go/Gin · Flutter · PostgreSQL 17
            </span>
            <span className="rounded-full bg-violet-500/20 px-2.5 py-0.5 font-mono-tech text-[10px] text-violet-300">
              10,600+ JOBS
            </span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <span>NVIDIA NIM Llama 3.1 70B</span>
              <span className="font-mono-tech text-emerald-400">92% MATCH</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <span>MCP LaTeX Tighten Pass #2</span>
              <span className="font-mono-tech text-[#a7a1ff]">1 PAGE OK</span>
            </div>
          </div>
        </div>
      );

    case "k8s":
      return (
        <div className={frameClass}>
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="font-mono-tech text-[11px] text-white/60">
              controller-runtime · Distroless (&lt;32 MiB)
            </span>
            <span className="rounded-full bg-[#584dff]/25 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#a7a1ff]">
              0 CRDS REQUIRED
            </span>
          </div>
          <div className="space-y-2 font-mono-tech text-xs">
            <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white/85">
              <span className="text-[#a7a1ff]">lifecycle.io/ttl:</span> &quot;24h&quot; · grace-period 300s
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <span className="text-white/75">Unstructured Watchers (ConfigMap, Secret, PVC, Svc)</span>
              <span className="text-emerald-400">RECONCILED</span>
            </div>
            <p className="text-[11px] text-white/55">
              Prometheus: controller_evictions_total · Dynamic RequeueAfter
            </p>
          </div>
        </div>
      );

    default:
      return (
        <div className={frameClass}>
          <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-mono-tech text-[11px] text-white/60">
              PRODUCTION SYSTEM
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
          </div>
          <p className="text-xs leading-relaxed text-white/80">
            End-to-end architecture combining typed backends, real-time AI inference, and refined editorial user interfaces.
          </p>
        </div>
      );
  }
}
