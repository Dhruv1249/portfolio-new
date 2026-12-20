"use client";

import React, { useEffect, useRef } from "react";

interface ParticleSculptureProps {
  accentColor?: [number, number, number];
  shapeMode?: number; // 0 = Faceted Core + Chamfered Astrolabe, 1 = Dual Octahedral Cage & Orbital Frame, 2 = Helical Fluted Monolith
  offsetX?: number;
  className?: string;
}

const VERT_SRC = `
attribute vec3 a_pos;
attribute vec3 a_normal;
attribute float a_energy;

uniform mat4 u_mvp;
uniform mat3 u_rot;
uniform float u_pixelRatio;

varying vec3 v_normal;
varying float v_energy;
varying float v_depth;

void main() {
  // Position is in local sculpture space when idle; rotated directly on GPU via u_rot
  vec3 worldPos = u_rot * a_pos;
  vec4 clip = u_mvp * vec4(worldPos, 1.0);
  gl_Position = clip;

  v_normal = normalize(u_rot * a_normal);
  v_energy = a_energy;
  v_depth = clamp((clip.z / clip.w) * 0.5 + 0.5, 0.0, 1.0);

  // Fine, razor-crisp micro-grains at rest; clean flare when dispersed
  float baseSize = mix(2.85, 1.40, v_depth);
  float boost = 1.0 + a_energy * 0.55;
  gl_PointSize = baseSize * boost * u_pixelRatio;
}
`;

const FRAG_SRC = `
precision highp float;

uniform vec3 u_accent;
varying vec3 v_normal;
varying float v_energy;
varying float v_depth;

void main() {
  vec2 uv = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(uv, uv);
  if (r2 > 1.0) discard;

  float z = sqrt(1.0 - r2);
  vec3 sphereN = normalize(vec3(uv.x, -uv.y, z));
  // Preserve 86% true facet normal so flat architectural planes shade razor-cleanly
  vec3 N = normalize(mix(v_normal, sphereN, 0.14));

  vec3 keyDir = normalize(vec3(-0.58, 0.76, 0.58));
  vec3 rimDir = normalize(vec3(0.75, -0.25, -0.5));

  float diff = max(dot(N, keyDir), 0.0);
  float s1 = max(dot(reflect(-keyDir, N), vec3(0.0, 0.0, 1.0)), 0.0);
  float s2 = s1 * s1;
  float s4 = s2 * s2;
  float s8 = s4 * s4;
  float spec = s8 * s8 * s4 * s2;
  float rBase = max(dot(N, rimDir), 0.0);
  float rim = rBase * rBase * sqrt(rBase);
  float ao = mix(1.0, 0.40, v_depth);

  vec3 shadowCol = vec3(0.085, 0.092, 0.125);
  vec3 litCol = vec3(0.84, 0.86, 0.94);
  vec3 matteFacet = mix(shadowCol, litCol, diff * 0.90 + 0.10) * ao;
  matteFacet += vec3(0.92, 0.94, 1.0) * spec * 0.34;
  matteFacet += u_accent * rim * 0.36;

  vec3 hotCore = mix(u_accent * 1.15 + vec3(0.22), vec3(0.82, 0.86, 0.95), 0.52);
  float e = smoothstep(0.02, 0.58, v_energy);
  vec3 finalCol = mix(matteFacet, hotCore, e);

  float restAlpha = smoothstep(1.0, 0.86, r2);
  float mistAlpha = smoothstep(1.0, 0.18, r2) * 0.92;
  float alpha = mix(restAlpha, mistAlpha, e);
  if (alpha < 0.30) discard;
  gl_FragColor = vec4(finalCol, alpha);
}
`;

const DESKTOP_PARTICLE_COUNT = 20000;
const MOBILE_PARTICLE_COUNT = 10000;
const SOFTWARE_PARTICLE_COUNT = 3600;

function isSoftwareWebGL(gl: WebGLRenderingContext): boolean {
  try {
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "")
      : String(gl.getParameter(gl.RENDERER) || "");
    return /swiftshader|llvmpipe|software|subzero|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

function buildIcosahedron(): {
  faces: Array<[[number, number, number], [number, number, number], [number, number, number], [number, number, number]]>;
  edges: Array<[[number, number, number], [number, number, number], [number, number, number]]>;
} {
  const t = (1 + Math.sqrt(5)) / 2;
  const rawVerts: [number, number, number][] = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ];
  const verts = rawVerts.map(([x, y, z]): [number, number, number] => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  });
  const indices: [number, number, number][] = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  const edgeMap = new Map<string, [number, number]>();
  const faces = indices.map(([a, b, c]) => {
    const pairs: [number, number][] = [[a, b], [b, c], [c, a]];
    for (const [p, q] of pairs) {
      const key = p < q ? `${p}-${q}` : `${q}-${p}`;
      if (!edgeMap.has(key)) edgeMap.set(key, [p, q]);
    }
    const va = verts[a], vb = verts[b], vc = verts[c];
    const ux = vb[0] - va[0], uy = vb[1] - va[1], uz = vb[2] - va[2];
    const vx = vc[0] - va[0], vy = vc[1] - va[1], vz = vc[2] - va[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    return [va, vb, vc, [nx, ny, nz]] as [
      [number, number, number],
      [number, number, number],
      [number, number, number],
      [number, number, number],
    ];
  });
  const edges = Array.from(edgeMap.values()).map(([a, b]) => {
    const va = verts[a], vb = verts[b];
    let mx = va[0] + vb[0], my = va[1] + vb[1], mz = va[2] + vb[2];
    const ml = Math.hypot(mx, my, mz) || 1;
    mx /= ml; my /= ml; mz /= ml;
    return [va, vb, [mx, my, mz]] as [
      [number, number, number],
      [number, number, number],
      [number, number, number],
    ];
  });
  return { faces, edges };
}

const { faces: ICO_FACES, edges: ICO_EDGES } = buildIcosahedron();

const OCTA_VERTS: [number, number, number][] = [
  [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1],
];
const OCTA_FACES = [
  [0, 4, 2], [0, 2, 5], [0, 5, 3], [0, 3, 4],
  [1, 2, 4], [1, 5, 2], [1, 3, 5], [1, 4, 3],
].map(([a, b, c]) => {
  const va = OCTA_VERTS[a], vb = OCTA_VERTS[b], vc = OCTA_VERTS[c];
  const ux = vb[0] - va[0], uy = vb[1] - va[1], uz = vb[2] - va[2];
  const vx = vc[0] - va[0], vy = vc[1] - va[1], vz = vc[2] - va[2];
  let nx = uy * vz - uz * vy;
  let ny = uz * vx - ux * vz;
  let nz = ux * vy - uy * vx;
  const nl = Math.hypot(nx, ny, nz) || 1;
  nx /= nl; ny /= nl; nz /= nl;
  return [va, vb, vc, [nx, ny, nz]] as [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ];
});
const OCTA_EDGES: Array<[[number, number, number], [number, number, number]]> = [
  [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 2], [1, 3], [1, 4], [1, 5],
  [2, 4], [4, 3], [3, 5], [5, 2],
].map(([a, b]) => [OCTA_VERTS[a], OCTA_VERTS[b]]);

function rotateVec(
  x: number,
  y: number,
  z: number,
  rx: number,
  rz: number
): [number, number, number] {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const y1 = y * cx - z * sx;
  const z1 = y * sx + z * cx;
  const cz = Math.cos(rz), sz = Math.sin(rz);
  return [x * cz - y1 * sz, x * sz + y1 * cz, z1];
}

function sampleSculpturePoints(count: number, mode: number): {
  positions: Float32Array;
  normals: Float32Array;
} {
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);

  let state = (mode + 1) * 0x9e3779b9;
  const nextRand = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Low-discrepancy R2 Fibonacci sequence for clean, clump-free surface tessellation
  const g = 1.324717957244746;
  const a1 = 1 / g;
  const a2 = 1 / (g * g);

  for (let i = 0; i < count; i++) {
    const h1 = (i * a1 + nextRand() * 0.002) % 1;
    const h2 = (i * a2 + nextRand() * 0.002) % 1;
    const h3 = nextRand();

    let x = 0, y = 0, z = 0;
    let nx = 0, ny = 0, nz = 1;

    if (mode === 1) {
      // Precision Dual Compound Octahedron & Orthogonal Machined Gimbal Frames
      if (i < count * 0.42) {
        const isInner = i % 2 === 1;
        const face = OCTA_FACES[Math.floor(i / 2) % OCTA_FACES.length];
        let u = h1, v = h2;
        if (u + v > 1) { u = 1 - u; v = 1 - v; }
        const w = 1 - u - v;
        const scale = isInner ? 0.92 : 1.05;
        const [a, b, c, fn] = face;
        const lx = (a[0] * u + b[0] * v + c[0] * w) * scale;
        const ly = (a[1] * u + b[1] * v + c[1] * w) * scale;
        const lz = (a[2] * u + b[2] * v + c[2] * w) * scale;
        if (isInner) {
          [x, y, z] = rotateVec(lx, ly, lz, 0.7854, 0.6155);
          [nx, ny, nz] = rotateVec(fn[0], fn[1], fn[2], 0.7854, 0.6155);
        } else {
          x = lx; y = ly; z = lz;
          nx = fn[0]; ny = fn[1]; nz = fn[2];
        }
      } else if (i < count * 0.60) {
        // Dense razor-sharp octahedral crease rails
        const isInner = i % 2 === 1;
        const [va, vb] = OCTA_EDGES[Math.floor(i / 2) % OCTA_EDGES.length];
        const s = (i % 180) / 179;
        const scale = isInner ? 0.925 : 1.055;
        const lx = (va[0] + (vb[0] - va[0]) * s) * scale;
        const ly = (va[1] + (vb[1] - va[1]) * s) * scale;
        const lz = (va[2] + (vb[2] - va[2]) * s) * scale;
        const lnl = Math.hypot(lx, ly, lz) || 1;
        if (isInner) {
          [x, y, z] = rotateVec(lx, ly, lz, 0.7854, 0.6155);
          [nx, ny, nz] = rotateVec(lx / lnl, ly / lnl, lz / lnl, 0.7854, 0.6155);
        } else {
          x = lx; y = ly; z = lz;
          nx = lx / lnl; ny = ly / lnl; nz = lz / lnl;
        }
      } else {
        // Two chamfered square-section machined orbital rings + sharp corner bevel rails
        const ringIdx = i % 2;
        const ang = h1 * Math.PI * 2;
        const isCornerEdge = i % 5 === 0;
        const baseR = ringIdx === 0 ? 1.24 : 1.50;
        const wSpan = 0.068;
        const tSpan = 0.044;
        let dr = 0, dy = 0, nr = 0, ndy = 0;
        if (isCornerEdge) {
          const corner = Math.floor(h3 * 4);
          dr = corner % 2 === 0 ? tSpan : -tSpan;
          dy = corner < 2 ? wSpan : -wSpan;
          nr = dr > 0 ? 0.7 : -0.7;
          ndy = dy > 0 ? 0.7 : -0.7;
        } else {
          const faceSel = Math.floor(h3 * 4);
          const span = (h2 - 0.5) * 2;
          if (faceSel === 0) { dr = tSpan; dy = span * wSpan; nr = 1; }
          else if (faceSel === 1) { dr = -tSpan; dy = span * wSpan; nr = -1; }
          else if (faceSel === 2) { dr = span * tSpan; dy = wSpan; ndy = 1; }
          else { dr = span * tSpan; dy = -wSpan; ndy = -1; }
        }
        const rr = baseR + dr;
        const tx = ringIdx === 0 ? 0.55 : -0.82;
        const tz = ringIdx === 0 ? 0.42 : -0.58;
        [x, y, z] = rotateVec(Math.cos(ang) * rr, dy, Math.sin(ang) * rr, tx, tz);
        [nx, ny, nz] = rotateVec(Math.cos(ang) * nr, ndy, Math.sin(ang) * nr, tx, tz);
      }
    } else if (mode === 2) {
      // Precision Twisted Octagonal Architectural Monolith + Sharp Ridge Rails + Gimbal Frame
      if (i < count * 0.58) {
        const yFrac = h1 * 2 - 1;
        const py = yFrac * 1.26;
        const twist = yFrac * 1.38;
        const taper = 0.74 - Math.abs(yFrac) * 0.22;

        const side = Math.floor(h2 * 8);
        const sideT = (h2 * 8) % 1;
        const ang0 = (side / 8) * Math.PI * 2;
        const ang1 = ((side + 1) / 8) * Math.PI * 2;
        const lx = (Math.cos(ang0) * (1 - sideT) + Math.cos(ang1) * sideT) * taper;
        const lz = (Math.sin(ang0) * (1 - sideT) + Math.sin(ang1) * sideT) * taper;

        // Crisp architectural stepped cornices along height
        const step = 1.0 + 0.045 * Math.sign(Math.sin(yFrac * Math.PI * 8));
        const ct = Math.cos(twist), st = Math.sin(twist);
        x = (lx * ct - lz * st) * step;
        z = (lx * st + lz * ct) * step;
        y = py;

        const midAng = (ang0 + ang1) * 0.5 + twist;
        nx = Math.cos(midAng);
        ny = 0.14 * yFrac;
        nz = Math.sin(midAng);
      } else if (i < count * 0.76) {
        // Explicit laser-sharp vertical helical ridge rails along all 8 corners
        const ridge = i % 8;
        const yFrac = h1 * 2 - 1;
        const py = yFrac * 1.26;
        const twist = yFrac * 1.38;
        const taper = (0.74 - Math.abs(yFrac) * 0.22) * (1.0 + 0.048 * Math.sign(Math.sin(yFrac * Math.PI * 8)));
        const ang = (ridge / 8) * Math.PI * 2 + twist;
        x = Math.cos(ang) * taper;
        z = Math.sin(ang) * taper;
        y = py;
        nx = Math.cos(ang);
        ny = 0.12 * yFrac;
        nz = Math.sin(ang);
      } else {
        // Twin sharp chamfered architectural gimbal rings framing the spire
        const ring = i % 2;
        const ang = h1 * Math.PI * 2;
        const isEdge = i % 4 === 0;
        const tSpan = 0.036;
        const wSpan = 0.056;
        const rad = ring === 0 ? 1.36 : 1.56;
        let dr = 0, dy = 0, nr = 0, ndy = 0;
        if (isEdge) {
          const c = Math.floor(h3 * 4);
          dr = c % 2 === 0 ? tSpan : -tSpan;
          dy = c < 2 ? wSpan : -wSpan;
          nr = dr > 0 ? 0.7 : -0.7;
          ndy = dy > 0 ? 0.7 : -0.7;
        } else {
          const f = Math.floor(h3 * 4);
          const s = (h2 - 0.5) * 2;
          if (f === 0) { dr = tSpan; dy = s * wSpan; nr = 1; }
          else if (f === 1) { dr = -tSpan; dy = s * wSpan; nr = -1; }
          else if (f === 2) { dr = s * tSpan; dy = wSpan; ndy = 1; }
          else { dr = s * tSpan; dy = -wSpan; ndy = -1; }
        }
        const tx = ring === 0 ? 0.65 : -0.58;
        const tz = ring === 0 ? 0.35 : -0.44;
        [x, y, z] = rotateVec(Math.cos(ang) * (rad + dr), dy, Math.sin(ang) * (rad + dr), tx, tz);
        [nx, ny, nz] = rotateVec(Math.cos(ang) * nr, ndy, Math.sin(ang) * nr, tx, tz);
      }
    } else {
      // Mode 0: Precision Faceted Icosahedron + Sharp Wireframe Edge Rails + 3 Chamfered Gyro Rings
      if (i < count * 0.44) {
        const face = ICO_FACES[i % ICO_FACES.length];
        let u = h1;
        let v = h2;
        if (u + v > 1) {
          u = 1 - u;
          v = 1 - v;
        }
        const w = 1 - u - v;
        const scale = 0.80;
        const [a, b, c, fn] = face;
        x = (a[0] * u + b[0] * v + c[0] * w) * scale;
        y = (a[1] * u + b[1] * v + c[1] * w) * scale;
        z = (a[2] * u + b[2] * v + c[2] * w) * scale;
        nx = fn[0];
        ny = fn[1];
        nz = fn[2];
      } else if (i < count * 0.56) {
        // Explicit sharp crease rails along all 30 edges of the core icosahedron
        const [va, vb, edgeN] = ICO_EDGES[i % ICO_EDGES.length];
        const s = (i % 160) / 159;
        const scale = 0.805;
        x = (va[0] + (vb[0] - va[0]) * s) * scale;
        y = (va[1] + (vb[1] - va[1]) * s) * scale;
        z = (va[2] + (vb[2] - va[2]) * s) * scale;
        nx = edgeN[0];
        ny = edgeN[1];
        nz = edgeN[2];
      } else {
        // 3 Precision square-section gyroscopic rings with crisp locked edge rails (zero dusty outer fog)
        const ringIdx = i % 3;
        const ang = h1 * Math.PI * 2;
        const isEdge = i % 5 === 0;
        const wSpan = 0.064;
        const tSpan = 0.042;
        const baseR = ringIdx === 0 ? 1.12 : ringIdx === 1 ? 1.34 : 1.56;

        let dr = 0, dy = 0, nr = 0, ndy = 0;
        if (isEdge) {
          const c = Math.floor(h3 * 4);
          dr = c % 2 === 0 ? tSpan : -tSpan;
          dy = c < 2 ? wSpan : -wSpan;
          nr = dr > 0 ? 0.7 : -0.7;
          ndy = dy > 0 ? 0.7 : -0.7;
        } else {
          const faceSel = Math.floor(h3 * 4);
          const span = (h2 - 0.5) * 2;
          if (faceSel === 0) { dr = tSpan; dy = span * wSpan; nr = 1; }
          else if (faceSel === 1) { dr = -tSpan; dy = span * wSpan; nr = -1; }
          else if (faceSel === 2) { dr = span * tSpan; dy = wSpan; ndy = 1; }
          else { dr = span * tSpan; dy = -wSpan; ndy = -1; }
        }

        const rr = baseR + dr;
        const rx = Math.cos(ang) * rr;
        const rz = Math.sin(ang) * rr;
        const ry = dy;

        const tilts: [number, number][] = [
          [0.45, 0.25],
          [-0.78, 0.62],
          [1.08, -0.48],
        ];
        const [tx, tz] = tilts[ringIdx];
        [x, y, z] = rotateVec(rx, ry, rz, tx, tz);
        [nx, ny, nz] = rotateVec(Math.cos(ang) * nr, ndy, Math.sin(ang) * nr, tx, tz);
      }
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    normals[i * 3] = nx;
    normals[i * 3 + 1] = ny;
    normals[i * 3 + 2] = nz;
  }

  return { positions, normals };
}

export function ParticleSculpture({
  accentColor = [0.345, 0.302, 1.0],
  shapeMode = 0,
  offsetX = 0.08,
  className = "",
}: ParticleSculptureProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const accentRef = useRef(accentColor);
  const shapeRef = useRef(shapeMode);
  const offsetXRef = useRef(offsetX);
  const morphDirtyRef = useRef(false);
  const particleCountRef = useRef(DESKTOP_PARTICLE_COUNT);
  const sampleCacheRef = useRef<
    Map<number, { positions: Float32Array; normals: Float32Array }>
  >(new Map());
  const targetHomeRef = useRef<{
    positions: Float32Array;
    normals: Float32Array;
  } | null>(null);

  useEffect(() => {
    accentRef.current = accentColor;
  }, [accentColor]);

  useEffect(() => {
    offsetXRef.current = offsetX;
  }, [offsetX]);

  useEffect(() => {
    if (shapeRef.current !== shapeMode) {
      shapeRef.current = shapeMode;
      const count = particleCountRef.current;
      let cached = sampleCacheRef.current.get(shapeMode);
      if (!cached || cached.positions.length !== count * 3) {
        cached = sampleSculpturePoints(count, shapeMode);
        sampleCacheRef.current.set(shapeMode, cached);
      }
      targetHomeRef.current = cached;
      morphDirtyRef.current = true;
    }
  }, [shapeMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: true,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const isSoftware = isSoftwareWebGL(gl);
    const isLowPower =
      window.innerWidth < 768 || (navigator.hardwareConcurrency || 4) <= 4;
    const particleCount = isSoftware
      ? SOFTWARE_PARTICLE_COUNT
      : isLowPower
        ? MOBILE_PARTICLE_COUNT
        : DESKTOP_PARTICLE_COUNT;
    particleCountRef.current = particleCount;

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

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    let initial = sampleCacheRef.current.get(shapeRef.current);
    if (!initial || initial.positions.length !== particleCount * 3) {
      initial = sampleSculpturePoints(particleCount, shapeRef.current);
      sampleCacheRef.current.set(shapeRef.current, initial);
    }
    targetHomeRef.current = initial;

    // Physics runs in LOCAL sculpture coordinates so GPU u_rot handles resting rotation at 0 CPU cost
    const homePos = new Float32Array(initial.positions);
    const homeNorm = new Float32Array(initial.normals);
    const curPos = new Float32Array(initial.positions);
    const vel = new Float32Array(particleCount * 3);
    const energy = new Float32Array(particleCount);
    const hang = new Float32Array(particleCount);
    const seeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      seeds[i] = Math.random();
    }

    const posBuf = gl.createBuffer();
    const normBuf = gl.createBuffer();
    const energyBuf = gl.createBuffer();

    const aPos = gl.getAttribLocation(prog, "a_pos");
    const aNorm = gl.getAttribLocation(prog, "a_normal");
    const aEnergy = gl.getAttribLocation(prog, "a_energy");

    // Pre-allocate GPU buffers ONCE; update with bufferSubData only when dirty
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, curPos, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, homeNorm, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(aNorm);
    gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, energyBuf);
    gl.bufferData(gl.ARRAY_BUFFER, energy, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(aEnergy);
    gl.vertexAttribPointer(aEnergy, 1, gl.FLOAT, false, 0, 0);

    const uMvp = gl.getUniformLocation(prog, "u_mvp");
    const uRot = gl.getUniformLocation(prog, "u_rot");
    const uPixelRatio = gl.getUniformLocation(prog, "u_pixelRatio");
    const uAccent = gl.getUniformLocation(prog, "u_accent");

    const pointer = {
      x: 10,
      y: 10,
      vx: 0,
      vy: 0,
      active: false,
      lastMoveAt: 0,
    };

    let cachedRect = canvas.getBoundingClientRect();
    let dprCap = isSoftware ? 1.0 : 1.35;
    let dpr = Math.min(window.devicePixelRatio || 1, dprCap);

    const updateSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      cachedRect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(canvas);

    const handlePointerMove = (e: PointerEvent) => {
      const nx = ((e.clientX - cachedRect.left) / Math.max(cachedRect.width, 1)) * 2 - 1;
      const ny = -(((e.clientY - cachedRect.top) / Math.max(cachedRect.height, 1)) * 2 - 1);
      if (pointer.active) {
        pointer.vx = Math.max(-0.26, Math.min(0.26, nx - pointer.x));
        pointer.vy = Math.max(-0.26, Math.min(0.26, ny - pointer.y));
      }
      if (nx !== pointer.x || ny !== pointer.y) {
        pointer.lastMoveAt = performance.now();
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);

    let rafId = 0;
    let cooldownTimer: ReturnType<typeof setTimeout> | null = null;
    let disposed = false;
    let isVisible = true;
    let contextLost = false;
    let lastFrame = 0;
    let prevCompletedAt = 0;
    let slowFrames = 0;
    const minFrameGap = isSoftware ? 33 : 15;
    const start = performance.now();
    const curAccent = [...accentRef.current];
    let curOffsetX = offsetXRef.current;
    let hasActiveWake = false;
    const mvp = new Float32Array(16);
    const rotMat = new Float32Array(9);

    const scheduleNextFrame = (delayMs = 0) => {
      if (disposed || contextLost || !isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      if (delayMs > 0) {
        rafId = 0;
        if (cooldownTimer === null) {
          cooldownTimer = setTimeout(() => {
            cooldownTimer = null;
            startLoop();
          }, delayMs);
        }
        return;
      }
      rafId = requestAnimationFrame(render);
    };

    const render = (now: number) => {
      if (disposed || contextLost || !isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      if (now - lastFrame < minFrameGap) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastFrame = now;
      const frameStart = performance.now();

      const t = (now - start) * 0.001;

      // Shape morphing (only runs while transitioning between projects)
      let posDirty = false;
      if (morphDirtyRef.current && targetHomeRef.current) {
        const targetPos = targetHomeRef.current.positions;
        const targetNorm = targetHomeRef.current.normals;
        let maxDiff = 0;
        for (let i = 0; i < homePos.length; i++) {
          const dp = (targetPos[i] - homePos[i]) * 0.16;
          homePos[i] += dp;
          if (!hasActiveWake) curPos[i] = homePos[i];
          homeNorm[i] += (targetNorm[i] - homeNorm[i]) * 0.16;
          const adp = dp < 0 ? -dp : dp;
          if (adp > maxDiff) maxDiff = adp;
        }
        posDirty = true;
        gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, homeNorm);
        if (maxDiff < 0.0004) {
          morphDirtyRef.current = false;
        }
      }

      for (let c = 0; c < 3; c++) {
        curAccent[c] += (accentRef.current[c] - curAccent[c]) * 0.1;
      }

      const aspect = canvas.width / Math.max(canvas.height, 1);
      const targetOffX = aspect > 1.1 ? offsetXRef.current : 0.0;
      curOffsetX += (targetOffX - curOffsetX) * 0.09;

      const ry = t * 0.24;
      const rx = 0.26 + Math.sin(t * 0.36) * 0.08;
      const cy = Math.cos(ry);
      const sy = Math.sin(ry);
      const cx = Math.cos(rx);
      const sx = Math.sin(rx);

      // Rotation matrix R (column-major for WebGL, rows for JS local<->world)
      const r00 = cy, r01 = 0, r02 = sy;
      const r10 = sy * sx, r11 = cx, r12 = -cy * sx;
      const r20 = -sy * cx, r21 = sx, r22 = cy * cx;

      const camZ = 4.45;
      const fovScale = 1.75;

      pointer.vx *= 0.72;
      pointer.vy *= 0.72;

      const mouseSpeed = Math.hypot(pointer.vx, pointer.vy);
      const hitRadius = 0.17;
      const hitRadiusSq = hitRadius * hitRadius;
      const invAspectFov = fovScale / aspect;

      // Transform pointer world velocity into local sculpture frame via R^T
      const localVx = r00 * pointer.vx + r10 * pointer.vy;
      const localVy = r01 * pointer.vx + r11 * pointer.vy;
      const localVz = r02 * pointer.vx + r12 * pointer.vy;

      // Only run the CPU physics loop while cursor is actively moving over canvas OR particles are settling
      const pointerInBounds =
        pointer.active &&
        pointer.x >= -1.05 &&
        pointer.x <= 1.05 &&
        pointer.y >= -1.05 &&
        pointer.y <= 1.05;
      const pointerMoving =
        pointerInBounds && (now - pointer.lastMoveAt < 120 || mouseSpeed > 0.0008);

      if (pointerMoving || hasActiveWake) {
        const baseSpring = 0.055;
        const baseDamping = 0.53;
        let stillMoving = false;
        let energyDirty = false;

        for (let i = 0; i < particleCount; i++) {
          const i3 = i * 3;
          let px = curPos[i3];
          let py = curPos[i3 + 1];
          let pz = curPos[i3 + 2];

          const hx = homePos[i3];
          const hy = homePos[i3 + 1];
          const hz = homePos[i3 + 2];

          if (pointerMoving) {
            // World-space rotated coordinates for exact cursor NDC intersection
            const wx = r00 * px + r02 * pz;
            const wy = r10 * px + r11 * py + r12 * pz;
            const wz = r20 * px + r21 * py + r22 * pz;

            const invDepth = 1.0 / (camZ - wz);
            const ndcX = wx * invAspectFov * invDepth + curOffsetX;
            const ndcY = wy * fovScale * invDepth;

            const dx = ndcX - pointer.x;
            const dy = ndcY - pointer.y;
            const d2 = dx * dx + dy * dy;

            if (d2 < hitRadiusSq) {
              const dist = Math.sqrt(d2);
              const tNorm = 1.0 - dist / hitRadius;
              const falloff = tNorm * Math.sqrt(tNorm);
              const seed = seeds[i];

              const boost = falloff * (2.1 + seed * 1.4);
              vel[i3] += localVx * boost;
              vel[i3 + 1] += localVy * boost;
              vel[i3 + 2] += localVz * boost;

              const swirl = t * 3.0 + seed * 6.283;
              const push = falloff * 0.014;
              vel[i3] += Math.cos(swirl) * push;
              vel[i3 + 1] += (Math.sin(swirl) + 0.35) * push;
              vel[i3 + 2] += Math.sin(swirl * 1.4) * push;

              hang[i] = Math.min(1.0, hang[i] + falloff * 0.75);
              energy[i] = Math.min(1.0, energy[i] + falloff * (0.55 + mouseSpeed * 5.0));
              energyDirty = true;
            }
          }

          const dispX = hx - px;
          const dispY = hy - py;
          const dispZ = hz - pz;
          const dispSq = dispX * dispX + dispY * dispY + dispZ * dispZ;
          const vSq = vel[i3] * vel[i3] + vel[i3 + 1] * vel[i3 + 1] + vel[i3 + 2] * vel[i3 + 2];

          if (dispSq > 1e-7 || vSq > 1e-7 || energy[i] > 0.004) {
            stillMoving = true;
            posDirty = true;
            energyDirty = true;

            hang[i] *= 0.84;
            const activeSpring = baseSpring * (1.0 - hang[i] * 0.85);
            const activeDamping = baseDamping + hang[i] * 0.34;

            vel[i3] = (vel[i3] + dispX * activeSpring) * activeDamping;
            vel[i3 + 1] = (vel[i3 + 1] + dispY * activeSpring) * activeDamping;
            vel[i3 + 2] = (vel[i3 + 2] + dispZ * activeSpring) * activeDamping;

            px += vel[i3];
            py += vel[i3 + 1];
            pz += vel[i3 + 2];

            const radSq = px * px + pz * pz;
            if (radSq > 5.5225) {
              const clampScale = 2.35 / Math.sqrt(radSq);
              px *= clampScale;
              pz *= clampScale;
            }

            curPos[i3] = px;
            curPos[i3 + 1] = py;
            curPos[i3 + 2] = pz;

            const targetE = Math.min(1.0, Math.sqrt(dispSq) * 1.85);
            energy[i] = Math.max(targetE, energy[i] * 0.84);
          } else if (hang[i] !== 0 || energy[i] !== 0) {
            curPos[i3] = hx;
            curPos[i3 + 1] = hy;
            curPos[i3 + 2] = hz;
            vel[i3] = 0;
            vel[i3 + 1] = 0;
            vel[i3 + 2] = 0;
            hang[i] = 0;
            energy[i] = 0;
          }
        }

        hasActiveWake = stillMoving;

        if (energyDirty) {
          gl.bindBuffer(gl.ARRAY_BUFFER, energyBuf);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, energy);
        }
      }

      if (posDirty) {
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, curPos);
      }

      const near = 0.1;
      const far = 20.0;
      const nf = 1 / (near - far);
      mvp[0] = invAspectFov; mvp[1] = 0; mvp[2] = 0; mvp[3] = 0;
      mvp[4] = 0; mvp[5] = fovScale; mvp[6] = 0; mvp[7] = 0;
      mvp[8] = -curOffsetX; mvp[9] = 0; mvp[10] = (far + near) * nf; mvp[11] = -1;
      mvp[12] = curOffsetX * camZ; mvp[13] = 0; mvp[14] = 2 * far * near * nf - camZ * ((far + near) * nf); mvp[15] = camZ;

      // Column-major mat3 matching R
      rotMat[0] = r00; rotMat[1] = r10; rotMat[2] = r20;
      rotMat[3] = r01; rotMat[4] = r11; rotMat[5] = r21;
      rotMat[6] = r02; rotMat[7] = r12; rotMat[8] = r22;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.uniformMatrix4fv(uMvp, false, mvp);
      gl.uniformMatrix3fv(uRot, false, rotMat);
      gl.uniform1f(uPixelRatio, dpr);
      gl.uniform3f(uAccent, curAccent[0], curAccent[1], curAccent[2]);

      gl.drawArrays(gl.POINTS, 0, particleCount);

      const frameElapsed = performance.now() - frameStart;
      const gapSinceLast = prevCompletedAt > 0 ? frameStart - prevCompletedAt : 16;
      prevCompletedAt = performance.now();

      // If WebGL rendering saturates the main thread/compositor, drop DPR to 1.0 and yield to the event loop
      if (frameElapsed > 24 || gapSinceLast > 90) {
        slowFrames++;
        if (slowFrames >= 3 && dprCap > 1.0) {
          dprCap = 1.0;
          updateSize();
          slowFrames = 0;
        }
        scheduleNextFrame(isSoftware ? 45 : 24);
      } else {
        slowFrames = Math.max(0, slowFrames - 1);
        scheduleNextFrame(0);
      }
    };

    const startLoop = () => {
      if (!disposed && !contextLost && !rafId && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(render);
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
      // Defer loop start until after hydration/timer commits so initial UI never blocks
    cooldownTimer = setTimeout(() => {
      cooldownTimer = null;
      startLoop();
    }, 32);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    // Defer loop start until after hydration/timer commits so initial UI never blocks
    cooldownTimer = setTimeout(() => {
      cooldownTimer = null;
      startLoop();
    }, 32);

    return () => {
      disposed = true;
      stopLoop();
      observer.disconnect();
      visObs.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(normBuf);
      gl.deleteBuffer(energyBuf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      canvas.width = 1;
      canvas.height = 1;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 h-full w-full block ${className}`}
    />
  );
}
