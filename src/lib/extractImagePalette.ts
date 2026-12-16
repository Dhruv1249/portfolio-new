export interface ShaderPalette {
  primary: [number, number, number];
  secondary: [number, number, number];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) return [l, l, l];
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    hue2rgb(p, q, h + 1 / 3),
    hue2rgb(p, q, h),
    hue2rgb(p, q, h - 1 / 3),
  ];
}

const paletteCache = new Map<string, ShaderPalette>();

/**
 * Matugen-inspired image palette extraction:
 * Samples an image onto a small offscreen canvas, scores chromatic hue bins by saturation
 * and perceptual balance, and derives lush primary wave + deep tonal companion colors.
 */
export async function extractImagePalette(
  src: string,
  fallback: ShaderPalette
): Promise<ShaderPalette> {
  if (!src || typeof window === "undefined") {
    return fallback;
  }
  const cached = paletteCache.get(src);
  if (cached) return cached;

  try {
    // Use a separate CORS fetch (bypassing non-CORS <img> cache collisions in Chromium)
    let fetchUrl = src;
    if (src.startsWith("http")) {
      const u = new URL(src);
      if (u.hostname === "cdn.sanity.io") {
        u.searchParams.delete("auto");
        u.searchParams.set("w", "640");
        u.searchParams.set("q", "90");
      }
      u.searchParams.set("_matugen", "1");
      fetchUrl = u.toString();
    }

    const res = await fetch(fetchUrl, {
      mode: src.startsWith("http") ? "cors" : "same-origin",
    });
    if (!res.ok) return fallback;
    const blob = await res.blob();
    const bitmap = await createImageBitmap(blob);

    const maxDim = Math.max(bitmap.width || 1, bitmap.height || 1);
    const scale = Math.min(1, 480 / maxDim);
    const cw = Math.max(1, Math.round((bitmap.width || 144) * scale));
    const ch = Math.max(1, Math.round((bitmap.height || 144) * scale));
    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      bitmap.close();
      return fallback;
    }

    // Preserve thin crisp UI & terminal font strokes (avoid diluting yellow text into black)
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bitmap, 0, 0, cw, ch);
    bitmap.close();
    const { data } = ctx.getImageData(0, 0, cw, ch);

    // 24 hue buckets to group chromatic pixels like Material You / Matugen quantizer
    const BINS = 24;
    const binWeights = new Float64Array(BINS);
    const binR = new Float64Array(BINS);
    const binG = new Float64Array(BINS);
    const binB = new Float64Array(BINS);
    let totalChromaticWeight = 0;

    for (let i = 0; i < data.length; i += 8) {
      const a = data[i + 3];
      if (a < 180) continue;

      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;
      const [hue, s, l] = rgbToHsl(r, g, b);

      // Ignore dead near-black and near-white neutral regions while keeping dark terminal glyphs
      if (l < 0.035 || l > 0.94 || s < 0.14) continue;

      const weight =
        Math.pow(s, 1.65) * Math.max(0.15, 1.0 - Math.abs(l - 0.5) * 0.9);
      if (weight <= 0.01) continue;

      const bin = Math.min(BINS - 1, Math.floor(hue * BINS) % BINS);
      binWeights[bin] += weight;
      binR[bin] += r * weight;
      binG[bin] += g * weight;
      binB[bin] += b * weight;
      totalChromaticWeight += weight;
    }

    if (totalChromaticWeight < 0.15) {
      paletteCache.set(src, fallback);
      return fallback;
    }

    // Smooth neighboring hue bins slightly so split hues combine cleanly
    let bestIdx = 0;
    let bestScore = -1;
    for (let i = 0; i < BINS; i++) {
      const prev = (i - 1 + BINS) % BINS;
      const next = (i + 1) % BINS;
      const score =
        binWeights[i] + (binWeights[prev] + binWeights[next]) * 0.35;
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }

    const w = binWeights[bestIdx] || 1;
    const avgR = binR[bestIdx] / w;
    const avgG = binG[bestIdx] / w;
    const avgB = binB[bestIdx] / w;
    const [h, s, l] = rgbToHsl(avgR, avgG, avgB);

    // Matugen tonal shaping: subtle atmospheric silk wave + deep tonal shadow
    const primaryRgb = hslToRgb(
      h,
      Math.min(0.54, Math.max(0.28, s * 0.7)),
      Math.min(0.4, Math.max(0.28, l * 0.75))
    );
    const secondaryRgb = hslToRgb(
      h,
      Math.min(0.42, Math.max(0.22, s * 0.62)),
      0.085
    );

    const palette: ShaderPalette = {
      primary: primaryRgb,
      secondary: secondaryRgb,
    };
    paletteCache.set(src, palette);
    return palette;
  } catch {
    return fallback;
  }
}
