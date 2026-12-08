import fs from "node:fs";
import path from "node:path";
import { createClient } from "@sanity/client";

// Load .env.local manually so node scripts/seed-sanity.mjs works standalone
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
}

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || !token) {
  console.error(
    "Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN in .env.local"
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2026-01-01",
  token,
  useCdn: false,
});

function rgb01ToHex([r, g, b]) {
  const toHex = (n) =>
    Math.max(0, Math.min(255, Math.round(n * 255)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

async function uploadImageAsset(relPublicPath) {
  const fullPath = path.resolve(process.cwd(), "public", relPublicPath.replace(/^\/+/, ""));
  if (!fs.existsSync(fullPath)) return null;
  const stream = fs.createReadStream(fullPath);
  const asset = await client.assets.upload("image", stream, {
    filename: path.basename(fullPath),
  });
  return {
    _type: "image",
    asset: {
      _type: "reference",
      _ref: asset._id,
    },
  };
}

// Parse portfolio.ts constants via dynamic ts/esbuild-free extraction? Better: keep clean JSON/TS import or inline read
// We use tsx or jiti? No, let's import using Node's native TypeScript strip-types (Node 26 supports .ts imports natively!)
const portfolioMod = await import(path.resolve(process.cwd(), "src/data/portfolio.ts"));
const { PROFILE, HIGHLIGHTS, PROJECTS } = portfolioMod;

async function main() {
  console.log(`Seeding Sanity project=${projectId} dataset=${dataset}...`);

  // 1. Upload unique local cover & gallery images once
  const uniqueImages = [
    ...new Set([
      ...PROJECTS.map((p) => p.imageSrc),
      ...PROJECTS.flatMap((p) => (p.gallery || []).map((g) => g.src)),
    ]),
  ];
  const imageAssetMap = {};
  for (const imgPath of uniqueImages) {
    console.log(`Uploading asset ${imgPath}...`);
    imageAssetMap[imgPath] = await uploadImageAsset(imgPath);
  }

  // 2. Seed Profile singleton
  await client.createOrReplace({
    _id: "profile-main",
    _type: "profile",
    name: PROFILE.name,
    brand: PROFILE.brand,
    roleHeadline: PROFILE.roleHeadline,
    heroLine1: PROFILE.heroLine1,
    heroLine2: PROFILE.heroLine2,
    heroSubline: PROFILE.heroSubline,
    email: PROFILE.email,
    phone: PROFILE.phone,
    location: PROFILE.location,
    github: PROFILE.github,
    linkedin: PROFILE.linkedin,
    education: PROFILE.education,
    experience: PROFILE.experience.map((e, i) => ({
      _key: `exp-${i}`,
      ...e,
    })),
    honors: PROFILE.honors.map((h, i) => ({
      _key: `honor-${i}`,
      ...h,
    })),
    openSource: PROFILE.openSource.map((o, i) => ({
      _key: `oss-${i}`,
      ...o,
    })),
  });
  console.log("Seeded profile-main");

  // 3. Seed Highlights
  for (let i = 0; i < HIGHLIGHTS.length; i++) {
    const h = HIGHLIGHTS[i];
    await client.createOrReplace({
      _id: `highlight-${h.id}`,
      _type: "highlight",
      badge: h.badge,
      title: h.title,
      subtitle: h.subtitle,
      href: h.href,
      sortOrder: i + 1,
    });
  }
  console.log(`Seeded ${HIGHLIGHTS.length} highlights`);

  // 4. Seed Projects
  for (let i = 0; i < PROJECTS.length; i++) {
    const p = PROJECTS[i];
    await client.createOrReplace({
      _id: `project-${p.slug}`,
      _type: "project",
      name: p.name,
      slug: { _type: "slug", current: p.slug },
      sortOrder: i + 1,
      featured: p.featured,
      shortTag: p.shortTag,
      category: p.category,
      timeline: p.timeline,
      role: p.role,
      summary: p.summary,
      editorialIntro: p.editorialIntro,
      disciplines: p.disciplines,
      stack: p.stack,
      coverImage: imageAssetMap[p.imageSrc] || undefined,
      fallbackImagePath: p.imageSrc,
      layoutVariant: p.layoutVariant,
      shaderPrimaryHex: rgb01ToHex(p.shaderColors.primary),
      shaderSecondaryHex: rgb01ToHex(p.shaderColors.secondary),
      githubUrl: p.githubUrl,
      liveUrl: p.liveUrl,
      mockupType: p.mockupType,
      mockupCaption: p.mockupCaption,
      showMockupHero: Boolean(p.showMockupHero),
      gallery: (p.gallery || [])
        .filter((g) => imageAssetMap[g.src])
        .map((g, idx) => ({
          _key: `gallery-${idx}`,
          image: imageAssetMap[g.src],
          caption: g.caption,
        })),
      metrics: p.metrics.map((m, idx) => ({
        _key: `metric-${idx}`,
        ...m,
      })),
      sections: p.sections.map((s, idx) => ({
        _key: `section-${idx}`,
        ...s,
      })),
    });
  }
  console.log(`Seeded ${PROJECTS.length} projects!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
