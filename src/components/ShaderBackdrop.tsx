"use client";

import React, { useEffect, useRef } from "react";

interface ShaderBackdropProps {
  primaryColor?: [number, number, number];
  secondaryColor?: [number, number, number];
  smoothTransition?: boolean;
  className?: string;
}

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_colorA;
uniform vec3 u_colorB;

float hash(vec2 p) {
#ifdef GL_FRAGMENT_PRECISION_HIGH
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
#else
  return fract(sin(mod(dot(p, vec2(12.9898, 78.233)), 6.2831853)) * 43.5453);
#endif
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  float t = u_time * 0.14;

  vec2 q = vec2(
    fbm(p * 1.45 + vec2(t * 0.55, -t * 0.35)),
    fbm(p * 1.45 + vec2(-t * 0.4, t * 0.5) + vec2(5.2, 1.3))
  );

  vec2 r = vec2(
    fbm(p * 1.7 + 2.6 * q + vec2(1.7, 9.2) + 0.25 * t),
    fbm(p * 1.7 + 2.6 * q + vec2(8.3, 2.8) - 0.22 * t)
  );

  float f = fbm(p * 1.35 + 2.2 * r);

  float ridge = smoothstep(0.36, 0.88, f);
  float specular = pow(clamp(1.0 - abs(f - 0.62) * 3.5, 0.0, 1.0), 3.2);

  vec3 base = vec3(0.012, 0.01, 0.02);
  vec3 col = mix(base, u_colorB * 0.5, smoothstep(0.18, 0.72, f));
  col = mix(col, u_colorA * 0.85, ridge * 0.62);
  col += u_colorA * specular * 0.38;
  col += vec3(0.92, 0.94, 1.0) * pow(specular, 4.0) * 0.14;

  float vig = smoothstep(1.32, 0.22, length(p));
  col *= mix(0.32, 1.0, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

export function ShaderBackdrop({
  primaryColor = [0.345, 0.302, 1.0],
  secondaryColor = [0.063, 0.0, 0.216],
  smoothTransition = false,
  className = "",
}: ShaderBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetColors = useRef({ a: primaryColor, b: secondaryColor });
  const smoothRef = useRef(smoothTransition);
  const redrawRef = useRef<((snap?: boolean) => void) | null>(null);

  useEffect(() => {
    smoothRef.current = smoothTransition;
  }, [smoothTransition]);

  useEffect(() => {
    targetColors.current = { a: primaryColor, b: secondaryColor };
    redrawRef.current?.(!smoothRef.current);
  }, [primaryColor, secondaryColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    let isSoftware = false;
    try {
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = dbg
        ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "")
        : String(gl.getParameter(gl.RENDERER) || "");
      isSoftware = /swiftshader|llvmpipe|software|subzero|basic render/i.test(renderer);
    } catch {
      isSoftware = false;
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uColorA = gl.getUniformLocation(prog, "u_colorA");
    const uColorB = gl.getUniformLocation(prog, "u_colorB");

    const curA = [...targetColors.current.a];
    const curB = [...targetColors.current.b];

    let rafId = 0;
    let cooldownTimer: ReturnType<typeof setTimeout> | null = null;
    let disposed = false;
    let isVisible = true;
    let contextLost = false;
    const start = performance.now();
    let lastFrame = 0;
    const minInterval = isSoftware ? 66 : 30;

    const drawFrame = (now: number, snap = false) => {
      if (disposed || contextLost) return;
      const t = (now - start) * 0.001;
      const ta = targetColors.current.a;
      const tb = targetColors.current.b;
      const rate = snap || !smoothRef.current ? 1.0 : 0.22;
      for (let i = 0; i < 3; i++) {
        curA[i] += (ta[i] - curA[i]) * rate;
        curB[i] += (tb[i] - curB[i]) * rate;
      }

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform3f(uColorA, curA[0], curA[1], curA[2]);
      gl.uniform3f(uColorB, curB[0], curB[1], curB[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    redrawRef.current = (snap = false) => {
      if (!disposed && !contextLost && isVisible && !document.hidden) {
        drawFrame(performance.now(), snap);
      }
    };

    const updateSize = () => {
      if (disposed || contextLost) return;
      const scale = isSoftware ? 0.22 : 0.4;
      const w = Math.max(1, Math.floor(canvas.clientWidth * scale));
      const h = Math.max(1, Math.floor(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        drawFrame(performance.now());
      }
    };

    updateSize();
    const resizeObs = new ResizeObserver(updateSize);
    resizeObs.observe(canvas);

    const tick = (now: number) => {
      if (disposed || contextLost || !isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      if (now - lastFrame >= minInterval) {
        lastFrame = now;
        const t0 = performance.now();
        drawFrame(now);
        const elapsed = performance.now() - t0;
        if (elapsed > 20) {
          rafId = 0;
          if (cooldownTimer === null) {
            cooldownTimer = setTimeout(() => {
              cooldownTimer = null;
              startLoop();
            }, 50);
          }
          return;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    // Draw initial frame immediately so first paint is never blank, then loop only while in viewport
    drawFrame(start);

    const startLoop = () => {
      if (!disposed && !contextLost && !rafId && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (cooldownTimer !== null) {
        clearTimeout(cooldownTimer);
        cooldownTimer = null;
      }
    };

    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0 }
    );
    visObs.observe(canvas);

    const onVisChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisChange);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      stopLoop();
    };
    const onContextRestored = () => {
      contextLost = false;
      drawFrame(performance.now(), true);
      startLoop();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    startLoop();

    return () => {
      disposed = true;
      redrawRef.current = null;
      stopLoop();
      resizeObs.disconnect();
      visObs.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      canvas.width = 1;
      canvas.height = 1;
    };
  }, []);

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-black ${className}`}
    >
      <canvas ref={canvasRef} className="h-full w-full block" />
    </div>
  );
}
