"use client";

import React, { useEffect, useRef } from "react";

export type CapabilityArtworkMode = "wireframe" | "glyph" | "topographic";

interface CapabilityCanvasCardProps {
  mode: CapabilityArtworkMode;
  accentHex?: string;
}

/**
 * Lightweight 2D Canvas generative artwork for /capabilities hero cards
 * (CanvasUI-inspired crisp wireframe, glyph-matrix sweep, and topographic contours).
 */
export function CapabilityCanvasCard({
  mode,
  accentHex = "#584dff",
}: CapabilityCanvasCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let disposed = false;
    let isVisible = true;
    let width = 440;
    let height = 320;
    let dpr = 1;
    let rafId = 0;
    let lastFrame = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.max(1, canvas.clientWidth || Math.round(canvas.getBoundingClientRect().width));
      const ch = Math.max(1, canvas.clientHeight || Math.round(canvas.getBoundingClientRect().height));
      const targetW = Math.round(cw * dpr);
      const targetH = Math.round(ch * dpr);
      if (cw !== width || ch !== height || canvas.width !== targetW || canvas.height !== targetH) {
        width = cw;
        height = ch;
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };
    resize();

    const start = performance.now();

    // Octahedral/cuboid wireframe geometry for mode === "wireframe"
    const cubeVerts: [number, number, number][] = [
      [-1, -1, -1],
      [1, -1, -1],
      [1, 1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
      [1, -1, 1],
      [1, 1, 1],
      [-1, 1, 1],
    ];
    const cubeEdges: [number, number][] = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ];
    const glyphs = "01ABCDEF[]{}<>/|::#+=*";

    const renderOnce = (now: number) => {
      if (disposed) return;

      const t = (now - start) * 0.001;
      const p = pointerRef.current;
      const aimX = p.active ? (p.x - 0.5) * 0.8 : 0;
      const aimY = p.active ? (p.y - 0.5) * 0.6 : 0;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#08080c";
      ctx.fillRect(0, 0, width, height);

      // Subtle hairline calibration grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
      ctx.lineWidth = 1;
      const step = 36;
      for (let gx = step; gx < width; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx + 0.5, 0);
        ctx.lineTo(gx + 0.5, height);
        ctx.stroke();
      }
      for (let gy = step; gy < height; gy += step) {
        ctx.beginPath();
        ctx.moveTo(0, gy + 0.5);
        ctx.lineTo(width, gy + 0.5);
        ctx.stroke();
      }

      const cx = width * 0.5;
      const cy = height * 0.46;

      if (mode === "wireframe") {
        // Multi-ring precision CAD wireframe nested cuboids (Ring 0 -> Ring 3 isolation)
        const layers = [
          { scale: 42, rxSpeed: 0.45, rySpeed: 0.65, col: "rgba(255,255,255,0.9)" },
          { scale: 68, rxSpeed: -0.3, rySpeed: 0.4, col: `${accentHex}cc` },
          { scale: 96, rxSpeed: 0.18, rySpeed: -0.25, col: "rgba(255,255,255,0.28)" },
        ];

        for (const layer of layers) {
          const rx = t * layer.rxSpeed + aimY;
          const ry = t * layer.rySpeed + aimX;
          const cosX = Math.cos(rx),
            sinX = Math.sin(rx);
          const cosY = Math.cos(ry),
            sinY = Math.sin(ry);

          const projected = cubeVerts.map(([vx, vy, vz]) => {
            const x1 = vx * cosY - vz * sinY;
            const z1 = vx * sinY + vz * cosY;
            const y2 = vy * cosX - z1 * sinX;
            const z2 = vy * sinX + z1 * cosX;
            const persp = 3.6 / (3.6 - z2 * 0.6);
            return [cx + x1 * layer.scale * persp, cy + y2 * layer.scale * persp];
          });

          ctx.strokeStyle = layer.col;
          ctx.lineWidth = layer.scale === 42 ? 1.35 : 1;
          ctx.beginPath();
          for (const [a, b] of cubeEdges) {
            ctx.moveTo(projected[a][0], projected[a][1]);
            ctx.lineTo(projected[b][0], projected[b][1]);
          }
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          for (const [px, py] of projected) {
            ctx.fillRect(px - 1.25, py - 1.25, 2.5, 2.5);
          }
        }
      } else if (mode === "glyph") {
        // Crisp monochrome protocol glyph sweep with sliding signal crest
        ctx.font = "11px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const cols = Math.floor(width / 20);
        const rows = Math.floor(height / 20);
        const sweepX = ((t * 0.35 + (p.active ? p.x * 0.5 : 0)) % 1.4) - 0.2;

        for (let r = 1; r < rows - 1; r++) {
          for (let c = 1; c < cols; c++) {
            const nx = c / Math.max(cols, 1);
            const ny = r / Math.max(rows, 1);
            const bandDist = Math.abs(nx - sweepX - (ny - 0.5) * 0.22);
            const ridge = Math.max(0, 1 - bandDist * 7.5);
            const idx = Math.floor(
              Math.abs(Math.sin(c * 1.7 + r * 3.1 + Math.floor(t * (2 + ridge * 5)))) *
                glyphs.length
            );
            const ch = glyphs[idx % glyphs.length];

            if (ridge > 0.38) {
              ctx.fillStyle = ridge > 0.72 ? "#ffffff" : accentHex;
            } else {
              const subtle =
                0.08 + 0.1 * Math.sin(nx * 5 + ny * 4 + t * 0.8);
              ctx.fillStyle = `rgba(255, 255, 255, ${subtle.toFixed(2)})`;
            }
            ctx.fillText(ch, c * 20, r * 20);
          }
        }
      } else {
        // Topographic elevation isoline contours + active orbital node pulse
        const levels = 11;
        for (let l = 1; l <= levels; l++) {
          const rad = 16 + l * 10.5;
          const active = l === Math.floor(((t * 2.2) % levels) + 1);
          ctx.strokeStyle = active
            ? "#ffffff"
            : l % 3 === 0
              ? `${accentHex}d8`
              : "rgba(255, 255, 255, 0.20)";
          ctx.lineWidth = active ? 1.5 : 1;
          ctx.beginPath();
          const segs = 72;
          for (let s = 0; s <= segs; s++) {
            const a = (s / segs) * Math.PI * 2;
            const warp =
              1 +
              0.16 * Math.sin(3 * a + t * 0.75 + l * 0.25 + aimX * 2) +
              0.08 * Math.cos(5 * a - t * 0.55 + aimY * 2);
            const rx = cx + Math.cos(a) * rad * warp * 1.32;
            const ry = cy + Math.sin(a) * rad * warp * 0.82;
            if (s === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
    };

    const tick = (now: number) => {
      if (disposed || !isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      if (now - lastFrame >= 30) {
        lastFrame = now;
        renderOnce(now);
      }
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!disposed && !rafId && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (!disposed && isVisible && !document.hidden) {
        renderOnce(performance.now());
      }
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          renderOnce(performance.now());
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVisChange = () => {
      if (document.hidden) stopLoop();
      else {
        renderOnce(performance.now());
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisChange);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: (e.clientX - rect.left) / Math.max(rect.width, 1),
        y: (e.clientY - rect.top) / Math.max(rect.height, 1),
        active: true,
      };
    };
    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };
    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave);

    renderOnce(start);
    startLoop();

    return () => {
      disposed = true;
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.width = 1;
      canvas.height = 1;
    };
  }, [mode, accentHex]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-auto absolute inset-0 h-full w-full"
    />
  );
}
