"use client";

import React, { useEffect, useRef } from "react";

export type ReliefVariant =
  | "menu"
  | "work"
  | "capabilities"
  | "about"
  | "contact"
  | "kernel-r"
  | "prtracker"
  | "calyx"
  | "open-overleaf"
  | "escom-grid"
  | "job-cruiser"
  | "ai-marketplace"
  | "k8s-lifecycle-controller"
  | "varanasi-tours"
  | "acer-sense-pro"
  | "case-systems"
  | "case-ai"
  | "case-cloud"
  | "case-fullstack"
  | "case-study";

interface BasReliefSculptureProps {
  variant?: ReliefVariant;
  accentColor?: [number, number, number];
  seed?: number;
  isLight?: boolean;
  subtle?: boolean;
  paused?: boolean;
  trackScroll?: boolean;
  forcedScrollY?: number;
  className?: string;
}

const VARIANT_ID: Record<ReliefVariant, number> = {
  menu: 0,
  work: 1,
  capabilities: 2,
  about: 3,
  contact: 4,
  "kernel-r": 5,
  prtracker: 6,
  calyx: 7,
  "open-overleaf": 8,
  "escom-grid": 9,
  "job-cruiser": 10,
  "ai-marketplace": 11,
  "k8s-lifecycle-controller": 12,
  "varanasi-tours": 13,
  "acer-sense-pro": 14,
  "case-systems": 15,
  "case-ai": 16,
  "case-cloud": 17,
  "case-fullstack": 18,
  "case-study": 18,
};

const FULLSCREEN_VERT = `
attribute vec2 a_quad;
varying vec2 v_uv;

void main() {
  v_uv = a_quad * 0.5 + 0.5;
  gl_Position = vec4(a_quad, 0.0, 1.0);
}
`;

// Single-pass 1:1 Scroll-Locked Sculptural Stone Wall (zero pointer hover overhead)
const RELIEF_FRAG = `
precision highp float;

varying vec2 v_uv;

uniform sampler2D u_normalMap;
uniform vec2 u_resolution;
uniform vec3 u_accent;
uniform float u_variant;
uniform float u_seed;
uniform float u_isLight;
uniform float u_subtle;
uniform float u_scroll;
uniform float u_viewScaleY;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = rot * p * 2.03 + vec2(13.1, 7.7);
    a *= 0.5;
  }
  return v;
}

vec2 rot2(vec2 p, float a) {
  float c = cos(a), s = sin(a);
  return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}

float sdHex(vec2 p, float r) {
  const vec3 k = vec3(-0.866025404, 0.5, 0.577350269);
  p = abs(p);
  p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
  p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
  return length(p) * sign(p.y);
}

float sdBox(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}

// Precision 45-degree chamfered stone plateau (crisp flat bevel, zero balloon dome)
float reliefProfile(float d, float width, float height) {
  float t = clamp(-d / max(width, 1e-4), 0.0, 1.0);
  float crisp = smoothstep(0.0, 0.85, t);
  float chamfer = min(1.0, t * 1.48);
  return mix(crisp, chamfer, 0.68) * height;
}

// Crisp machined gable/chamfer ridge (knife-clean crest instead of blurry Gaussian halo)
float ridgeBand(float d, float halfThick, float height) {
  float ad = abs(d);
  float w = max(halfThick * 0.82, 1e-4);
  float crest = w * 0.24;
  float slope = clamp(1.0 - max(0.0, ad - crest) / max(w - crest, 1e-4), 0.0, 1.0);
  return smoothstep(0.0, 1.0, slope) * height;
}

// Sharp V-grooved architectural incision for hairline engravings & louvers
float grooveRib(float phase, float sharpness) {
  float tri = 1.0 - abs(fract(phase) * 2.0 - 1.0);
  return pow(clamp(tri, 0.0, 1.0), sharpness);
}

float curvedBlade(vec2 p, vec2 origin, float angle, float len, float bow, float halfW, float ribs, float height) {
  vec2 q = rot2(p - origin, -angle);
  float u = clamp(q.x / max(len, 1e-4), 0.0, 1.0);
  float bendY = q.y - bow * sin(u * 3.14159) - 0.10 * (u * u - u) * len;
  float envelope = pow(sin(pow(u, 0.62) * 3.14159), 1.45);
  float w = halfW * 0.78 * (0.04 + 0.96 * envelope);

  float dAlong = max(0.0, max(-q.x, q.x - len));
  float dist = length(vec2(dAlong, max(0.0, abs(bendY) - w * 0.12))) - w * 0.84;

  float base = reliefProfile(dist, w * 0.72, height);
  float normY = bendY / max(w, 0.008);
  float spine = clamp(1.0 - abs(normY) * 2.4, 0.0, 1.0) * 0.28 * height * envelope * smoothstep(-0.008, 0.012, -dist);
  float fluting = 0.08 * cos(bendY * ribs + u * 9.0) * smoothstep(0.08, 0.55, base / max(height, 1e-4));
  return max(0.0, base * (1.0 + fluting) + spine);
}

float bandMask(float localY, float period) {
  return smoothstep(period * 0.49, period * 0.30, abs(localY));
}

vec2 uvToDoc(vec2 uvCoord, float aspect) {
  float docY = (1.0 - uvCoord.y) * u_viewScaleY + u_scroll;
  float docX = (uvCoord.x - 0.5) * (aspect * u_viewScaleY);
  return vec2(docX, docY);
}

// ===========================================================================
// MAIN SITE SURFACES (0..4)
// ===========================================================================

// 0. MENU: Precision Architectural Fluted Vault & Crisp Astrolabe Hairlines framing the Portal
float variantMenu(vec2 doc, float aspect) {
  vec2 portalC = doc - vec2(0.0, 0.27);
  float r = length(portalC);

  float h = 0.0;
  // Crisp hairline beveled portal rings cradling the miniature page card
  h = max(h, ridgeBand(r - 0.29, 0.011, 0.92));
  h = max(h, ridgeBand(r - 0.37, 0.008, 0.72));
  h = max(h, ridgeBand(r - 0.52, 0.012, 0.86));
  h = max(h, ridgeBand(r - 0.74, 0.010, 0.76));
  h = max(h, ridgeBand(r - 0.98, 0.012, 0.62));

  // Crisp 45-degree architectural fluted louver pleats flanking the left nav & right milestone zones
  vec2 wingL = rot2(doc - vec2(-aspect * 0.26, 0.66), -0.58);
  float fanL = grooveRib(wingL.y * 14.0 + 0.35 * sin(wingL.x * 3.0), 1.35) * smoothstep(0.55, 0.12, abs(wingL.x)) * smoothstep(0.42, 0.08, abs(wingL.y)) * 0.78;

  vec2 wingR = rot2(doc - vec2(aspect * 0.28, 0.60), 0.58);
  float fanR = grooveRib(wingR.y * 14.0 + 0.35 * sin(wingR.x * 3.0), 1.35) * smoothstep(0.55, 0.12, abs(wingR.x)) * smoothstep(0.42, 0.08, abs(wingR.y)) * 0.78;

  // Crisp subtle origami diagonal crease blades along lower corners
  h = max(h, curvedBlade(doc, vec2(-aspect * 0.44, 0.84), -0.38, 0.76,  0.09, 0.056, 78.0, 0.82));
  h = max(h, curvedBlade(doc, vec2( aspect * 0.44, 0.82), -2.76, 0.76, -0.09, 0.056, 78.0, 0.82));
  return max(h, max(fanL, fanR));
}

// 1. /work: Stepped Architectural Hex Monoliths & Sweeping Turbine Fins
float variantWork(vec2 doc, float aspect) {
  float bandPeriod = 1.15;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 anchor = vec2(side * aspect * 0.31, localY);

  float h = 0.0;
  vec2 hp1 = rot2(anchor, 0.25 * bandIdx);
  float hex1 = sdHex(hp1, 0.27);
  float hex2 = sdHex(rot2(anchor - vec2(-side * 0.14, 0.10), 0.5), 0.18);
  h = max(h, reliefProfile(hex1, 0.12, 0.84) * (1.0 + 0.10 * sin(hp1.x * 36.0)));
  h = max(h, reliefProfile(hex2, 0.10, 0.94));
  h = max(h, ridgeBand(abs(hex1 + 0.05), 0.015, 0.42));
  h = max(h, curvedBlade(anchor, vec2(-side * 0.08, -0.04), side > 0.0 ? 2.4 : 0.72, 0.58, side * 0.09, 0.068, 58.0, 0.88));
  h = max(h, curvedBlade(anchor, vec2(-side * 0.04,  0.04), side > 0.0 ? 2.8 : 0.32, 0.50, side * 0.07, 0.058, 62.0, 0.76));
  h *= env;

  float wave = ridgeBand(localY - 0.12 * sin(doc.x * 2.5 + bandIdx), 0.025, 0.28) * env;
  return max(h, wave);
}

// 2. /capabilities: Sharp Machined Architectural Louvres, Chamfered Chevron Monoliths & Vernier Hairlines
float variantCapabilities(vec2 doc, float aspect) {
  float bandPeriod = 1.24;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 q = vec2(doc.x - side * aspect * 0.30, localY);

  // Fine architectural CNC diagonal louvers inside diamond monolith window
  vec2 rq = rot2(q, side * 0.62);
  float hexBound = sdHex(rot2(q, side * 0.25), 0.36);
  float louvers = grooveRib(rq.x * 18.0, 1.35) * smoothstep(0.04, -0.06, hexBound) * 0.82;
  float hexBevel = ridgeBand(abs(hexBound + 0.01), 0.011, 0.90);

  // Precision hairline Vernier calibration circles
  float r = length(q);
  float vernier1 = ridgeBand(r - 0.22, 0.009, 0.78);
  float vernier2 = ridgeBand(r - 0.44, 0.011, 0.84);
  float vernierTicks = grooveRib(atan(q.y, q.x) * (24.0 / 6.2831853), 2.2) * smoothstep(0.45, 0.43, r) * smoothstep(0.37, 0.40, r) * 0.55;

  float monolith = max(max(louvers, hexBevel), max(vernier1, max(vernier2, vernierTicks))) * env;
  float spineL = ridgeBand(doc.x + aspect * 0.33 - 0.05 * sin(doc.y * 2.4), 0.011, 0.36);
  float spineR = ridgeBand(doc.x - aspect * 0.33 + 0.05 * cos(doc.y * 2.4), 0.011, 0.36);
  return max(monolith, max(spineL, spineR));
}

// 3. /about: Seamless Chambered Nautilus Fossils & 5-Petal Botanical Calyxes
float variantAbout(vec2 doc, float aspect) {
  float bandPeriod = 1.18;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 p = vec2(doc.x - side * aspect * 0.28, localY);

  float h = 0.0;
  if (mod(bandIdx, 2.0) < 0.5) {
    float r = length(p);
    float a = atan(p.y, p.x);
    float logR = log(max(r, 0.02));
    float spiral = cos(logR * 15.0 - 2.0 * a);
    float maskDisk = smoothstep(0.52, 0.08, r);
    float septa = smoothstep(0.08, 0.36, abs(sin(9.0 * a + logR * 3.5))) * 0.78 + 0.22;
    h = max(0.0, spiral * 0.5 + 0.5) * maskDisk * septa * 0.95 * env;
  } else {
    float r = length(p);
    float a = atan(p.y, p.x);
    float petalShape = 0.32 + 0.14 * cos(5.0 * a + 0.3 * sin(r * 8.0));
    float bloom = reliefProfile(r - petalShape, 0.20, 0.90) * (1.0 + 0.18 * cos(10.0 * a + r * 14.0));
    float pistil = reliefProfile(r - 0.10, 0.09, 1.0);
    h = max(bloom, pistil) * env;
  }

  float tendril = ridgeBand(doc.x - 0.26 * sin(doc.y * 2.8 + 0.5), 0.024, 0.45);
  return max(h, tendril);
}

// 4. /contact: Sculpted Crescent Ribbon & Medallion Framing the Form
float variantContact(vec2 doc, float aspect) {
  vec2 p = doc - vec2(-aspect * 0.22, 0.58);
  float h = 0.0;
  h = max(h, curvedBlade(p, vec2(-0.18,  0.12), -0.58, 0.88, 0.14, 0.082, 66.0, 0.94));
  h = max(h, curvedBlade(p, vec2(-0.12,  0.18), -0.32, 0.78, 0.11, 0.072, 72.0, 0.84));
  h = max(h, curvedBlade(p, vec2(-0.08, -0.06),  1.45, 0.62, -0.10, 0.068, 64.0, 0.80));

  float r = length(p - vec2(0.06, -0.08));
  h = max(h, max(reliefProfile(r - 0.10, 0.10, 0.92), max(ridgeBand(r - 0.28, 0.022, 0.86), ridgeBand(r - 0.44, 0.018, 0.62))));
  return max(h, ridgeBand(doc.y - 0.56 + 0.24 * sin(doc.x * 2.2 - 0.4), 0.045, 0.42));
}

// ===========================================================================
// PROJECT STORY WORLDS (5..14)
// ===========================================================================

// 5. kernel-r: Crisp Stepped Silicon Wafer Die, Machined Ring 0->3 Frames & EEVDF Tree Bus
float storyKernel(vec2 doc, float aspect) {
  float h = 0.0;
  // Crisp chamfered Ring 0->3 protection hex frames & rectilinear silicon die (zero soft sphere!)
  vec2 c = doc - vec2(aspect * 0.26, 0.40);
  float dieCore = reliefProfile(sdBox(rot2(c, 0.7854), vec2(0.09, 0.09)), 0.035, 0.94);
  float ring0   = ridgeBand(sdHex(c, 0.19), 0.011, 0.88);
  float ring1   = ridgeBand(sdHex(rot2(c, 0.5236), 0.31), 0.010, 0.78);
  float ring3   = ridgeBand(sdHex(c, 0.46), 0.012, 0.92);
  // Crisp radial bus pins etched into die perimeter
  float r = length(c);
  float busPins = grooveRib(atan(c.y, c.x) * (20.0 / 6.2831853), 2.4) * smoothstep(0.48, 0.44, r) * smoothstep(0.18, 0.22, r) * 0.46;
  h = max(max(dieCore, ring0), max(max(ring1, ring3), busPins));

  // Stepped RB-tree bifurcation & rectilinear page-table frames down scroll bands
  float bandPeriod = 1.20;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? -1.0 : 1.0;
  vec2 b = vec2(doc.x - side * aspect * 0.28, localY);

  float trunk = ridgeBand(sdSeg(b, vec2(0.0, -0.32), vec2(0.0, -0.02)), 0.010, 0.84);
  float forkL = ridgeBand(sdSeg(b, vec2(0.0, -0.02), vec2(-0.22, 0.20)), 0.010, 0.80);
  float forkR = ridgeBand(sdSeg(b, vec2(0.0, -0.02), vec2( 0.22, 0.20)), 0.010, 0.80);
  float subL1 = ridgeBand(sdSeg(b, vec2(-0.22, 0.20), vec2(-0.34, 0.38)), 0.008, 0.68);
  float subL2 = ridgeBand(sdSeg(b, vec2(-0.22, 0.20), vec2(-0.10, 0.38)), 0.008, 0.68);
  float node0 = reliefProfile(sdBox(rot2(b - vec2(0.0, -0.02), 0.7854), vec2(0.045, 0.045)), 0.025, 0.94);
  float nodeL = reliefProfile(sdBox(rot2(b - vec2(-0.22, 0.20), 0.7854), vec2(0.036, 0.036)), 0.020, 0.86);
  float nodeR = reliefProfile(sdBox(rot2(b - vec2( 0.22, 0.20), 0.7854), vec2(0.036, 0.036)), 0.020, 0.86);
  float tree = max(max(trunk, max(forkL, forkR)), max(max(subL1, subL2), max(node0, max(nodeL, nodeR)))) * env;

  float bus = ridgeBand(doc.x - aspect * 0.26 - 0.035 * sin(doc.y * 4.0), 0.010, 0.34);
  return max(h, max(tree, bus));
}

// 6. prtracker: Branching Git PR Merge Forks & 6-Tier Service Sentinel Rings
float storyPRTracker(vec2 doc, float aspect) {
  float bandPeriod = 1.18;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 p = vec2(doc.x - side * aspect * 0.26, localY);

  // Main trunk & curved PR branch merging seamlessly back into main
  float mainLine = ridgeBand(p.x, 0.022, 0.84);
  float prBranch = ridgeBand(p.x - side * 0.24 * pow(sin(clamp((localY + 0.36) / 0.72, 0.0, 1.0) * 3.14159), 1.4), 0.018, 0.78);
  float commit1 = reliefProfile(length(p - vec2(0.0, -0.34)) - 0.055, 0.05, 0.95);
  float commit2 = reliefProfile(length(p - vec2(side * 0.24, 0.0)) - 0.055, 0.05, 0.95);
  float mergeNode = reliefProfile(length(p - vec2(0.0, 0.34)) - 0.065, 0.055, 1.0);

  // Tripartite HITL review halo orbiting PR node
  float halo = ridgeBand(length(p - vec2(side * 0.24, 0.0)) - 0.16, 0.016, 0.58);
  float prGraph = max(max(mainLine, prBranch), max(halo, max(commit1, max(commit2, mergeNode)))) * env;

  // Continuous Git main rail across full page height
  float fullRail = ridgeBand(doc.x - aspect * 0.30, 0.018, 0.42);
  return max(prGraph, fullRail);
}

// 7. calyx: 5-Petal Global Phenology Flora & Köppen-Geiger Geodesic Climate Arcs
float storyCalyx(vec2 doc, float aspect) {
  float bandPeriod = 1.18;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 p = vec2(doc.x - side * aspect * 0.27, localY);

  float r = length(p);
  float a = atan(p.y, p.x);
  // Rich 5-petal botanical blossom + global latitude geodesic rings
  float petal = 0.30 + 0.15 * cos(5.0 * a + 0.28 * sin(r * 7.5));
  float bloom = reliefProfile(r - petal, 0.22, 0.92) * (1.0 + 0.18 * cos(10.0 * a + r * 14.0));
  float pistil = reliefProfile(r - 0.09, 0.08, 1.0);

  // Geodesic latitude/longitude isolines carved across the globe behind flora
  float latArcs = ridgeBand(sin(doc.y * 8.0 + 0.4 * cos(doc.x * 4.0)), 0.18, 0.28);
  float globeRing = ridgeBand(r - 0.46, 0.018, 0.56);
  return max(max(bloom, pistil), globeRing) * env + latArcs * 0.85;
}

// 8. open-overleaf: Architectural Manuscript Folios, Drafting Compasses & 20-Tool MCP Halo
float storyOverleaf(vec2 doc, float aspect) {
  float bandPeriod = 1.20;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 p = vec2(doc.x - side * aspect * 0.28, localY);

  // Stepped classical manuscript sheets overlapping slightly like LaTeX pages
  float sheet1 = reliefProfile(sdBox(rot2(p - vec2(-0.04, 0.02), -0.08), vec2(0.19, 0.26)), 0.09, 0.72);
  float sheet2 = reliefProfile(sdBox(rot2(p - vec2( 0.05, -0.02), 0.10), vec2(0.19, 0.26)), 0.09, 0.86);
  // Classical drafting compass arc + 20-tool radial MCP dots ring
  float r = length(p);
  float compass = ridgeBand(r - 0.36, 0.018, 0.75);
  float toolTicks = smoothstep(0.55, 0.98, cos(atan(p.y, p.x) * 20.0)) * ridgeBand(r - 0.42, 0.025, 0.62);

  float folio = max(max(sheet1, sheet2), max(compass, toolTicks)) * env;
  // Crisp golden-ratio editorial margin rule
  float rule = ridgeBand(doc.x + aspect * 0.34, 0.014, 0.34);
  return max(folio, rule);
}

// 9. escom-grid: Radial Substation Node Graph, MST Fault Spans & Power Rings
float storyESCOM(vec2 doc, float aspect) {
  float bandPeriod = 1.18;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 p = vec2(doc.x - side * aspect * 0.27, localY);

  // Substation transformer hub + 5 Minimum-Spanning-Tree feeder radials
  float hub = reliefProfile(length(p) - 0.09, 0.08, 0.98);
  float ring = ridgeBand(length(p) - 0.26, 0.018, 0.68);
  float rays = 0.0;
  rays = max(rays, ridgeBand(sdSeg(p, vec2(0.0), vec2( 0.36,  0.14)), 0.015, 0.82));
  rays = max(rays, ridgeBand(sdSeg(p, vec2(0.0), vec2(-0.34,  0.18)), 0.015, 0.82));
  rays = max(rays, ridgeBand(sdSeg(p, vec2(0.0), vec2( 0.22, -0.32)), 0.015, 0.82));
  rays = max(rays, ridgeBand(sdSeg(p, vec2(0.0), vec2(-0.26, -0.28)), 0.015, 0.82));
  rays = max(rays, reliefProfile(length(p - vec2( 0.36,  0.14)) - 0.045, 0.04, 0.90));
  rays = max(rays, reliefProfile(length(p - vec2(-0.34,  0.18)) - 0.045, 0.04, 0.90));
  rays = max(rays, reliefProfile(length(p - vec2( 0.22, -0.32)) - 0.045, 0.04, 0.90));

  // Sweeping voltage sine wave behind the page
  float acWave = ridgeBand(doc.x - 0.22 * sin(doc.y * 5.2), 0.018, 0.38);
  return max(max(hub, max(ring, rays)) * env, acWave);
}

// 10. job-cruiser: Precision Target Reticle & Cascading AI Neural Funnels
float storyJobCruiser(vec2 doc, float aspect) {
  float bandPeriod = 1.18;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 p = vec2(doc.x - side * aspect * 0.28, localY);

  float r = length(p);
  float target1 = ridgeBand(r - 0.14, 0.020, 0.88);
  float target2 = ridgeBand(r - 0.28, 0.018, 0.78);
  float target3 = ridgeBand(r - 0.42, 0.016, 0.66);
  float needle = max(
    curvedBlade(p, vec2(0.0), 0.785, 0.36, 0.0, 0.045, 30.0, 0.95),
    curvedBlade(p, vec2(0.0), -2.356, 0.36, 0.0, 0.045, 30.0, 0.95)
  );
  float cascade = max(target1, max(target2, max(target3, needle))) * env;
  float funnel = ridgeBand(abs(doc.x) - (0.36 - 0.12 * sin(doc.y * 2.2)), 0.020, 0.32);
  return max(cascade, funnel);
}

// 11. ai-marketplace: Nested Modular JSON-AST Bento Blocks & Ribbon Waves
float storyMarketplace(vec2 doc, float aspect) {
  float bandPeriod = 1.16;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 p = vec2(doc.x - side * aspect * 0.27, localY);

  // Isometric modular storefront AST blocks layered smoothly at multiple Z heights
  vec2 q = rot2(p, 0.16 * side);
  float cardA = reliefProfile(sdBox(q - vec2(-0.14, -0.10), vec2(0.14, 0.10)), 0.07, 0.76);
  float cardB = reliefProfile(sdBox(q - vec2( 0.12, -0.06), vec2(0.12, 0.14)), 0.07, 0.88);
  float cardC = reliefProfile(sdBox(q - vec2(-0.02,  0.14), vec2(0.24, 0.09)), 0.07, 0.96);
  float heroFrame = ridgeBand(abs(sdBox(q, vec2(0.32, 0.28))), 0.018, 0.62);

  float blocks = max(max(cardA, cardB), max(cardC, heroFrame)) * env;
  float astRibbon = ridgeBand(doc.x + side * 0.1 * sin(doc.y * 3.8), 0.022, 0.28);
  return max(blocks, astRibbon);
}

// 12. k8s-lifecycle-controller: 7-Spoke Kubernetes Helm Wheel & Orbital Eviction Pods
float storyK8s(vec2 doc, float aspect) {
  float bandPeriod = 1.20;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 p = vec2(doc.x - side * aspect * 0.28, localY);

  float r = length(p);
  float a = atan(p.y, p.x);
  // 7-spoke Helm wheel ring + outer heptagonal hex shield + spokes (continuous 7*a harmonic!)
  float outerWheel = ridgeBand(r - 0.34, 0.026, 0.90);
  float innerHub   = reliefProfile(r - 0.10, 0.08, 0.96);
  float spokes     = smoothstep(0.82, 0.98, cos(7.0 * a)) * smoothstep(0.42, 0.34, r) * smoothstep(0.06, 0.12, r) * 0.85;
  float hexShell   = ridgeBand(abs(sdHex(rot2(p, 0.25), 0.44)), 0.016, 0.56);

  return max(max(outerWheel, innerHub), max(spokes, hexShell)) * env;
}

// 13. varanasi-tours: Rising Sun Medallion & Concentric Sacred Ganges Ripples
float storyVaranasi(vec2 doc, float aspect) {
  vec2 c = doc - vec2(aspect * 0.26, 0.46);
  float r = length(c);
  // Solar medallion + sacred architectural lotus dome
  float sun = reliefProfile(r - 0.16, 0.14, 0.98);
  float rayHalo = smoothstep(0.35, 0.95, cos(atan(c.y, c.x) * 16.0)) * smoothstep(0.55, 0.16, r) * 0.52;
  // Wide tranquil river ripples descending smoothly across the whole scroll page
  float ripples = pow(max(0.0, sin(doc.y * 9.5 + 0.65 * sin(doc.x * 3.2))), 2.2) * 0.42;
  float ghatSteps = ridgeBand(abs(sdBox(doc - vec2(-aspect * 0.28, 1.35), vec2(0.30, 0.18))), 0.025, 0.62);
  return max(max(sun, rayHalo), max(ripples, ghatSteps));
}

// 14. acer-sense-pro: Dual Counter-Rotating 9-Blade Fan Impellers & Copper Heat-Pipes
float storyAcerSense(vec2 doc, float aspect) {
  float bandPeriod = 1.22;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 p = vec2(doc.x - side * aspect * 0.27, localY);

  float r = length(p);
  float a = atan(p.y, p.x);
  // Dual curved 9-blade Predator turbine impeller (zero seam via integer harmonic 9*a!)
  float bladeWave = cos(9.0 * (a + r * 3.2 * side));
  float fanDisk = smoothstep(0.05, 0.14, r) * smoothstep(0.42, 0.32, r);
  float fan = max(0.0, bladeWave * 0.5 + 0.5) * fanDisk * 0.92;
  float hub = reliefProfile(r - 0.10, 0.08, 0.98);
  float shroud = ridgeBand(r - 0.41, 0.024, 0.88);

  // Dual curved thermal heat-pipes sweeping down page margins
  float pipe1 = ridgeBand(doc.x - aspect * 0.25 + 0.08 * sin(doc.y * 3.5), 0.022, 0.48);
  float pipe2 = ridgeBand(doc.x - aspect * 0.20 + 0.08 * sin(doc.y * 3.5), 0.022, 0.48);
  return max(max(fan, max(hub, shroud)) * env, max(pipe1, pipe2));
}

// ===========================================================================
// DYNAMIC CATEGORY FALLBACK WORLDS FOR NEW PROJECTS (15..18, modulated by u_seed)
// ===========================================================================

// 15. Systems & Rust: Deterministic Privilege Rings & Architectural Bus Traces
float storyCatSystems(vec2 doc, float aspect, float seed) {
  float bandPeriod = 1.18 + seed * 0.14;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx + floor(seed * 2.0), 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 p = vec2(doc.x - side * aspect * (0.24 + seed * 0.08), localY);

  float r = length(p);
  float ang = 0.35 + seed * 1.8 + bandIdx * 0.4;
  float hexOuter = ridgeBand(abs(sdHex(rot2(p, ang), 0.34)), 0.020, 0.88);
  float ringMid  = ridgeBand(r - (0.20 + seed * 0.04), 0.018, 0.80);
  float core     = reliefProfile(r - 0.10, 0.08, 0.98);
  float trace    = ridgeBand(doc.x - side * aspect * 0.26 - 0.05 * sin(doc.y * (3.5 + seed * 2.5)), 0.016, 0.40);
  return max(max(max(hexOuter, ringMid), core) * env, trace);
}

// 16. AI & ML: Harmonic Neural Rosettes & Latent Tensor Ribbons
float storyCatAI(vec2 doc, float aspect, float seed) {
  float bandPeriod = 1.16 + seed * 0.14;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 p = vec2(doc.x - side * aspect * (0.25 + seed * 0.06), localY);

  float r = length(p);
  float a = atan(p.y, p.x);
  float lobes = 4.0 + floor(seed * 4.0);
  float petal = 0.28 + 0.13 * cos(lobes * a + seed * 3.14);
  float bloom = reliefProfile(r - petal, 0.19, 0.90) * (1.0 + 0.14 * cos(lobes * 2.0 * a));
  float nucleus = reliefProfile(r - 0.09, 0.08, 1.0);
  float ribbon = curvedBlade(p, vec2(-side * 0.12, -0.20), side > 0.0 ? 0.6 + seed * 0.4 : 2.5 - seed * 0.4, 0.65, 0.10, 0.062, 54.0, 0.82);
  float field = ridgeBand(doc.x - 0.22 * sin(doc.y * 3.2 + seed * 6.28), 0.020, 0.36);
  return max(max(max(bloom, nucleus), ribbon) * env, field);
}

// 17. Cloud & K8s: Orbital Mesh Constellations & Distributed Links
float storyCatCloud(vec2 doc, float aspect, float seed) {
  float bandPeriod = 1.20 + seed * 0.12;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 p = vec2(doc.x - side * aspect * (0.25 + seed * 0.06), localY);

  float r = length(p);
  float a = atan(p.y, p.x);
  float spokesN = 5.0 + floor(seed * 4.0);
  float outerOrbit = ridgeBand(r - 0.36, 0.022, 0.88);
  float spokes     = smoothstep(0.76, 0.97, cos(spokesN * a + seed * 2.0)) * smoothstep(0.38, 0.32, r) * smoothstep(0.06, 0.12, r) * 0.82;
  float hub        = reliefProfile(r - 0.10, 0.08, 0.96);
  float spine      = ridgeBand(doc.x - side * aspect * 0.28, 0.016, 0.36);
  return max(max(max(outerOrbit, spokes), hub) * env, spine);
}

// 18. Full Stack & General Case Study: Stepped Modular Folios & Flowing Horizon Ridges
float storyCatFullStack(vec2 doc, float aspect, float seed) {
  float bandPeriod = 1.18 + seed * 0.12;
  float bandIdx = floor(doc.y / bandPeriod);
  float localY = mod(doc.y, bandPeriod) - bandPeriod * 0.5;
  float env = bandMask(localY, bandPeriod);
  float side = mod(bandIdx, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 p = vec2(doc.x - side * aspect * (0.25 + seed * 0.06), localY);

  vec2 q = rot2(p, side * (0.14 + seed * 0.22));
  float panelA = reliefProfile(sdBox(q - vec2(-0.10, -0.06), vec2(0.16, 0.14)), 0.08, 0.80);
  float panelB = reliefProfile(sdBox(q - vec2( 0.10,  0.08), vec2(0.14, 0.16)), 0.08, 0.92);
  float frame  = ridgeBand(abs(sdBox(q, vec2(0.30, 0.28))), 0.018, 0.64);
  float horizon = ridgeBand(localY - 0.14 * sin(doc.x * 2.8 + seed * 6.28), 0.022, 0.34);
  return max(max(panelA, max(panelB, frame)) * env, horizon);
}

float evalDocHeight(vec2 uvCoord, float organicMask, float aspect) {
  vec2 doc = uvToDoc(uvCoord, aspect);
  float v = u_variant;
  float h = 0.0;

  if (v < 0.5) h = variantMenu(doc, aspect);
  else if (v < 1.5) h = variantWork(doc, aspect);
  else if (v < 2.5) h = variantCapabilities(doc, aspect);
  else if (v < 3.5) h = variantAbout(doc, aspect);
  else if (v < 4.5) h = variantContact(doc, aspect);
  else if (v < 5.5) h = storyKernel(doc, aspect);
  else if (v < 6.5) h = storyPRTracker(doc, aspect);
  else if (v < 7.5) h = storyCalyx(doc, aspect);
  else if (v < 8.5) h = storyOverleaf(doc, aspect);
  else if (v < 9.5) h = storyESCOM(doc, aspect);
  else if (v < 10.5) h = storyJobCruiser(doc, aspect);
  else if (v < 11.5) h = storyMarketplace(doc, aspect);
  else if (v < 12.5) h = storyK8s(doc, aspect);
  else if (v < 13.5) h = storyVaranasi(doc, aspect);
  else if (v < 14.5) h = storyAcerSense(doc, aspect);
  else if (v < 15.5) h = storyCatSystems(doc, aspect, u_seed);
  else if (v < 16.5) h = storyCatAI(doc, aspect, u_seed);
  else if (v < 17.5) h = storyCatCloud(doc, aspect, u_seed);
  else h = storyCatFullStack(doc, aspect, u_seed);

  return h * organicMask;
}

// Steady sculptural emergence across document-locked coordinates (no pointer hover disturbance)
float evalDocMask(vec2 uvCoord, float aspect) {
  vec2 doc = uvToDoc(uvCoord, aspect);
  float n1 = fbm(doc * 4.2);
  float n2 = vnoise(doc * 18.0);
  float organicNoise = n1 * 0.78 + n2 * 0.22;
  return smoothstep(0.06, 0.56, 0.86 + (organicNoise - 0.45) * 0.34);
}

void main() {
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 aspectVec = vec2(aspect, 1.0);

  float mask = evalDocMask(v_uv, aspect);
  float H = evalDocHeight(v_uv, mask, aspect);

  vec2 eps = vec2(0.55 / max(u_resolution.y, 1.0), 0.0);
  float epsX = eps.x / aspect;

  float mR = evalDocMask(v_uv + vec2(epsX, 0.0), aspect);
  float mL = evalDocMask(v_uv - vec2(epsX, 0.0), aspect);
  float mU = evalDocMask(v_uv + vec2(0.0, eps.x), aspect);
  float mD = evalDocMask(v_uv - vec2(0.0, eps.x), aspect);

  float hR = evalDocHeight(v_uv + vec2(epsX, 0.0), mR, aspect);
  float hL = evalDocHeight(v_uv - vec2(epsX, 0.0), mL, aspect);
  float hU = evalDocHeight(v_uv + vec2(0.0, eps.x), mU, aspect);
  float hD = evalDocHeight(v_uv - vec2(0.0, eps.x), mD, aspect);

  float reliefStrength = mix(15.5, 13.5, u_subtle);
  vec3 N = normalize(vec3((hL - hR) * reliefStrength, (hD - hU) * reliefStrength, 1.0));

  // Tight 4-step heightfield cast shadow hugging bevel walls cleanly
  vec2 lightStep = normalize(vec2(-0.66, 0.75)) / aspectVec;
  float shadow = 1.0;
  for (int i = 1; i <= 4; i++) {
    float dist = float(i) * 0.0055;
    vec2 suv = v_uv + lightStep * dist;
    float sM = evalDocMask(suv, aspect);
    float sH = evalDocHeight(suv, sM, aspect);
    float occ = clamp((sH - H - float(i) * 0.028) * 4.8, 0.0, 1.0);
    shadow = min(shadow, 1.0 - occ * mix(0.86, 0.78, u_subtle));
  }

  float avgNeighbor = (hR + hL + hU + hD) * 0.25;
  float creviceAO = clamp(1.0 - max(0.0, avgNeighbor - H) * 3.0, 0.42, 1.0);
  float wallContact = smoothstep(0.0, 0.05, H);
  float ao = mix(1.0, creviceAO, 0.86) * (0.90 + 0.10 * wallContact);

  // Fine honed mineral normal grain (3.8x finer scale so silhouettes stay razor-crisp)
  vec2 doc = uvToDoc(v_uv, aspect);
  vec3 mapN = texture2D(u_normalMap, doc * 3.8).xyz * 2.0 - 1.0;
  N = normalize(N + vec3(mapN.xy * mix(0.11, 0.08, u_subtle), 0.0));

  float cloudGrain = fbm(doc * 6.5);
  float stonePits = vnoise(doc * 140.0);
  float plasterGrain = (cloudGrain - 0.5) * 0.028 + (stonePits - 0.5) * 0.014;

  // Crisp studio raking light
  vec3 keyDir  = normalize(vec3(-0.64, 0.72, 0.58));
  vec3 fillDir = normalize(vec3( 0.75, -0.45, 0.50));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);

  float diff = max(dot(N, keyDir), 0.0);
  float fill = max(dot(N, fillDir), 0.0);
  float rim  = pow(clamp(1.0 - dot(N, viewDir), 0.0, 1.0), 1.85) * smoothstep(0.02, 0.26, H);
  float spec = pow(max(dot(reflect(-keyDir, N), viewDir), 0.0), 26.0);

  // DARK MODE: Recessed Honed Obsidian & Architectural Basalt behind foreground text
  vec3 darkBase = vec3(0.015, 0.017, 0.023);
  vec3 darkMid  = mix(vec3(0.125, 0.132, 0.162), vec3(0.088, 0.094, 0.120), u_subtle);
  vec3 darkHi   = mix(vec3(0.340, 0.355, 0.425), vec3(0.220, 0.232, 0.288), u_subtle);

  float darkShade = (0.22 + 0.78 * diff) * mix(shadow, 1.0, 0.14);
  vec3 darkCol = mix(darkBase, darkMid, clamp(darkShade, 0.0, 1.0)) * ao;
  darkCol += (darkHi - darkMid) * pow(diff, 2.2) * shadow * smoothstep(0.015, 0.26, H);
  darkCol += vec3(0.55, 0.58, 0.72) * spec * mix(0.24, 0.14, u_subtle) * shadow;
  darkCol += u_accent * (rim * mix(0.28, 0.18, u_subtle) + fill * 0.04 * smoothstep(0.03, 0.30, H));
  darkCol += vec3(plasterGrain * mix(0.45, 0.28, u_subtle));

  // LIGHT MODE: Rich Sculpted Gallery Limestone with real shadow depth (not bland flat white)
  vec3 lightShadow = mix(vec3(0.555, 0.568, 0.602), vec3(0.620, 0.632, 0.664), u_subtle);
  vec3 lightWall   = mix(vec3(0.842, 0.848, 0.864), vec3(0.875, 0.880, 0.892), u_subtle);
  vec3 lightPeak   = mix(vec3(0.955, 0.958, 0.968), vec3(0.942, 0.946, 0.956), u_subtle);

  float lightShade = clamp(0.30 + 0.70 * diff, 0.0, 1.0) * mix(0.46, 1.0, shadow);
  vec3 lightCol = mix(lightShadow, lightWall, smoothstep(0.16, 0.72, lightShade)) * ao;
  lightCol = mix(lightCol, lightPeak, smoothstep(0.56, 0.96, diff * shadow) * smoothstep(0.02, 0.28, H));
  lightCol += vec3(plasterGrain * mix(0.65, 0.42, u_subtle));

  vec3 col = mix(darkCol, lightCol, u_isLight);

  // Atmospheric edge depth without brightening behind dark ink in Light Mode
  float vig = dot(v_uv - 0.5, v_uv - 0.5);
  float leftFocus = smoothstep(0.65, -0.35, v_uv.x - 0.5) * u_subtle;
  col *= mix(1.0 - vig * 0.34 - leftFocus * 0.14, 1.0 - vig * 0.14, u_isLight);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function linkProgram(
  gl: WebGLRenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

export function BasReliefSculpture({
  variant = "menu",
  accentColor = [0.345, 0.302, 1.0],
  seed = 0,
  isLight = false,
  subtle = false,
  paused = false,
  trackScroll = false,
  forcedScrollY,
  className = "",
}: BasReliefSculptureProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wakeRef = useRef(true);
  const startLoopRef = useRef<(() => void) | null>(null);
  const stateRef = useRef({
    variantId: VARIANT_ID[variant] ?? 0,
    accent: accentColor,
    seed,
    isLight,
    subtle,
    paused,
    trackScroll,
    forcedScrollY,
  });

  useEffect(() => {
    stateRef.current = {
      variantId: VARIANT_ID[variant] ?? 0,
      accent: accentColor,
      seed,
      isLight,
      subtle,
      paused,
      trackScroll,
      forcedScrollY,
    };
    wakeRef.current = true;
    startLoopRef.current?.();
  }, [variant, accentColor, seed, isLight, subtle, paused, trackScroll, forcedScrollY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const reliefProg = linkProgram(gl, FULLSCREEN_VERT, RELIEF_FRAG);
    if (!reliefProg) return;

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const normalTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, normalTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([128, 128, 255, 255])
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D, null);

    let disposed = false;
    let contextLost = false;
    let needsDraw = true;
    const normalImg = new Image();
    normalImg.onload = () => {
      if (disposed || contextLost || !normalTex) return;
      gl.bindTexture(gl.TEXTURE_2D, normalTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        normalImg
      );
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.bindTexture(gl.TEXTURE_2D, null);
      needsDraw = true;
      startLoop();
    };
    normalImg.src = "/textures/plaster-normal.jpg";

    const reliefAttrQuad = gl.getAttribLocation(reliefProg, "a_quad");
    const reliefLocs = {
      normalMap: gl.getUniformLocation(reliefProg, "u_normalMap"),
      resolution: gl.getUniformLocation(reliefProg, "u_resolution"),
      accent: gl.getUniformLocation(reliefProg, "u_accent"),
      variant: gl.getUniformLocation(reliefProg, "u_variant"),
      seed: gl.getUniformLocation(reliefProg, "u_seed"),
      isLight: gl.getUniformLocation(reliefProg, "u_isLight"),
      subtle: gl.getUniformLocation(reliefProg, "u_subtle"),
      scroll: gl.getUniformLocation(reliefProg, "u_scroll"),
      viewScaleY: gl.getUniformLocation(reliefProg, "u_viewScaleY"),
    };

    let width = 1440;
    let height = 900;
    let viewScaleY = 1.0;
    let isVisible = true;
    let rafId = 0;

    const startLoop = () => {
      if (!disposed && !contextLost && !rafId && isVisible && !document.hidden && !stateRef.current.paused) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    startLoopRef.current = startLoop;

    const resize = () => {
      if (disposed || contextLost) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.15);
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      const cssScale = rect.width / Math.max(window.innerWidth, 1);
      const nextScaleY =
        cssScale > 0.05
          ? rect.height / Math.max(window.innerHeight * cssScale, 1)
          : 1.0;
      if (Math.abs(nextScaleY - viewScaleY) > 0.01) {
        viewScaleY = nextScaleY;
        needsDraw = true;
      }
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        needsDraw = true;
      }
      if (needsDraw) startLoop();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          needsDraw = true;
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      isVisible = document.visibilityState === "visible";
      if (isVisible) {
        needsDraw = true;
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onScroll = () => {
      if (stateRef.current.trackScroll && !stateRef.current.paused) {
        startLoop();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      stopLoop();
    };
    const onContextRestored = () => {
      contextLost = false;
      needsDraw = true;
      startLoop();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    const initialIsLight =
      stateRef.current.isLight ||
      (stateRef.current.trackScroll &&
        document.documentElement.getAttribute("data-theme") === "light");
    const curAccent: [number, number, number] = [...stateRef.current.accent];
    let curIsLight = initialIsLight ? 1 : 0;
    let curSubtle = stateRef.current.subtle ? 1 : 0;
    let lastScroll = -1;
    let lastVariant = -1;
    let lastSeed = -1;
    let idleStreak = 0;

    const drawNow = (): boolean => {
      if (disposed || contextLost || !isVisible || document.hidden || stateRef.current.paused) {
        return false;
      }

      const tgt = stateRef.current;

      const scrollPx =
        tgt.forcedScrollY !== undefined
          ? tgt.forcedScrollY
          : tgt.trackScroll
            ? window.scrollY
            : 0;
      // Move sculpted background at 0.42x speed relative to 1.0x DOM for true Z-depth separation
      const parallax = tgt.trackScroll ? 0.42 : 1.0;
      const scrollNorm = (scrollPx * parallax) / Math.max(window.innerHeight, 1);

      const scrollDelta = Math.abs(scrollNorm - lastScroll);
      const themeDelta =
        Math.abs((tgt.isLight ? 1 : 0) - curIsLight) +
        Math.abs((tgt.subtle ? 1 : 0) - curSubtle);
      const accentDelta =
        Math.abs(tgt.accent[0] - curAccent[0]) +
        Math.abs(tgt.accent[1] - curAccent[1]) +
        Math.abs(tgt.accent[2] - curAccent[2]);

      const active =
        needsDraw ||
        wakeRef.current ||
        scrollDelta > 0.0001 ||
        themeDelta > 0.002 ||
        accentDelta > 0.002 ||
        tgt.variantId !== lastVariant ||
        tgt.seed !== lastSeed;

      needsDraw = false;
      wakeRef.current = false;
      if (active) {
        idleStreak = 0;
      } else {
        idleStreak++;
        if (idleStreak > 24) return false;
      }

      lastScroll = scrollNorm;
      lastVariant = tgt.variantId;
      lastSeed = tgt.seed;

      curAccent[0] += (tgt.accent[0] - curAccent[0]) * 0.14;
      curAccent[1] += (tgt.accent[1] - curAccent[1]) * 0.14;
      curAccent[2] += (tgt.accent[2] - curAccent[2]) * 0.14;

      curIsLight += ((tgt.isLight ? 1 : 0) - curIsLight) * 0.42;
      curSubtle += ((tgt.subtle ? 1 : 0) - curSubtle) * 0.35;

      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.useProgram(reliefProg);
      gl.enableVertexAttribArray(reliefAttrQuad);
      gl.vertexAttribPointer(reliefAttrQuad, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, normalTex);
      gl.uniform1i(reliefLocs.normalMap, 0);
      gl.uniform2f(reliefLocs.resolution, width, height);
      gl.uniform3f(reliefLocs.accent, curAccent[0], curAccent[1], curAccent[2]);
      gl.uniform1f(reliefLocs.variant, tgt.variantId);
      gl.uniform1f(reliefLocs.seed, tgt.seed);
      gl.uniform1f(reliefLocs.isLight, curIsLight);
      gl.uniform1f(reliefLocs.subtle, curSubtle);
      gl.uniform1f(reliefLocs.scroll, scrollNorm);
      gl.uniform1f(reliefLocs.viewScaleY, viewScaleY);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      return true;
    };

    function renderFrame() {
      const keepRunning = drawNow();
      if (keepRunning && !disposed && !contextLost) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    }

    // Draw initial frame synchronously so canvas never flashes blank black before first RAF
    drawNow();
    startLoop();

    return () => {
      disposed = true;
      startLoopRef.current = null;
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      gl.deleteTexture(normalTex);
      gl.deleteBuffer(quadBuf);
      gl.deleteProgram(reliefProg);
      canvas.width = 1;
      canvas.height = 1;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 h-full w-full ${className}`}
    />
  );
}
