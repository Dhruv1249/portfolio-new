"use cache";

import { cacheLife, cacheTag } from "next/cache";
import {
  HIGHLIGHTS as FALLBACK_HIGHLIGHTS,
  PROFILE as FALLBACK_PROFILE,
  PROJECTS as FALLBACK_PROJECTS,
  HighlightNotification,
  LayoutVariant,
  ProjectCategory,
  ProjectItem,
} from "@/data/portfolio";
import { hexToRgb01, sanityClient, urlForImage } from "./client";

export type ProfileData = typeof FALLBACK_PROFILE;

const PROJECTS_QUERY = `*[_type == "project"] | order(sortOrder asc, _createdAt asc) {
  "slug": slug.current,
  name,
  shortTag,
  category,
  timeline,
  role,
  summary,
  editorialIntro,
  disciplines,
  stack,
  coverImage,
  fallbackImagePath,
  layoutVariant,
  shaderPrimaryHex,
  shaderSecondaryHex,
  featured,
  githubUrl,
  liveUrl,
  mockupType,
  mockupCaption,
  showMockupHero,
  gallery,
  metrics,
  sections
}`;

const HIGHLIGHTS_QUERY = `*[_type == "highlight"] | order(sortOrder asc, _createdAt asc) {
  "_id": _id,
  badge,
  title,
  subtitle,
  href
}`;

const PROFILE_QUERY = `*[_type == "profile"][0] {
  name,
  brand,
  roleHeadline,
  heroLine1,
  heroLine2,
  heroSubline,
  email,
  phone,
  location,
  github,
  linkedin,
  education,
  experience,
  honors,
  openSource
}`;

export async function getProjects(): Promise<ProjectItem[]> {
  cacheTag("portfolio", "projects");
  cacheLife("minutes");

  try {
    const docs = await sanityClient.fetch<Array<Record<string, unknown>>>(
      PROJECTS_QUERY
    );
    if (!docs || docs.length === 0) return FALLBACK_PROJECTS;

    return docs
      .filter((d) => typeof d.slug === "string" && typeof d.name === "string")
      .map((d): ProjectItem => {
        const imageUrl =
          urlForImage(d.coverImage) ||
          (typeof d.fallbackImagePath === "string" && d.fallbackImagePath) ||
          "/images/work-kernel.jpg";

        return {
          slug: String(d.slug),
          name: String(d.name),
          shortTag: String(d.shortTag || ""),
          category: (d.category as ProjectCategory) || "Full Stack",
          timeline: String(d.timeline || ""),
          role: String(d.role || ""),
          summary: String(d.summary || ""),
          editorialIntro: String(d.editorialIntro || d.summary || ""),
          disciplines: Array.isArray(d.disciplines)
            ? d.disciplines.map(String)
            : [],
          stack: Array.isArray(d.stack) ? d.stack.map(String) : [],
          shaderColors: {
            primary: hexToRgb01(
              typeof d.shaderPrimaryHex === "string" ? d.shaderPrimaryHex : undefined,
              [0.345, 0.302, 1.0]
            ),
            secondary: hexToRgb01(
              typeof d.shaderSecondaryHex === "string"
                ? d.shaderSecondaryHex
                : undefined,
              [0.063, 0.0, 0.216]
            ),
          },
          imageSrc: imageUrl,
          layoutVariant:
            (d.layoutVariant as LayoutVariant) || "layoutType1",
          featured: Boolean(d.featured),
          githubUrl:
            typeof d.githubUrl === "string" && d.githubUrl
              ? d.githubUrl
              : undefined,
          liveUrl:
            typeof d.liveUrl === "string" && d.liveUrl ? d.liveUrl : undefined,
          mockupType:
            (d.mockupType as ProjectItem["mockupType"]) || "kernel",
          mockupCaption: String(d.mockupCaption || ""),
          showMockupHero: Boolean(d.showMockupHero),
          gallery: Array.isArray(d.gallery)
            ? d.gallery
                .map((g: Record<string, unknown>) => ({
                  src: urlForImage(g?.image) || "",
                  caption: String(g?.caption ?? ""),
                }))
                .filter((g) => g.src.length > 0)
            : [],
          metrics: Array.isArray(d.metrics)
            ? d.metrics.map((m: Record<string, unknown>) => ({
                value: String(m?.value ?? ""),
                label: String(m?.label ?? ""),
              }))
            : [],
          sections: Array.isArray(d.sections)
            ? d.sections.map((s: Record<string, unknown>) => ({
                title: String(s?.title ?? ""),
                body: String(s?.body ?? ""),
              }))
            : [],
        };
      });
  } catch {
    return FALLBACK_PROJECTS;
  }
}

export async function getHighlights(): Promise<HighlightNotification[]> {
  cacheTag("portfolio", "highlights");
  cacheLife("minutes");

  try {
    const docs = await sanityClient.fetch<Array<Record<string, unknown>>>(
      HIGHLIGHTS_QUERY
    );
    if (!docs || docs.length === 0) return FALLBACK_HIGHLIGHTS;

    return docs.map((d) => ({
      id: String(d._id),
      badge: String(d.badge || ""),
      title: String(d.title || ""),
      subtitle: String(d.subtitle || ""),
      href: String(d.href || "/work"),
    }));
  } catch {
    return FALLBACK_HIGHLIGHTS;
  }
}

export async function getProfile(): Promise<ProfileData> {
  cacheTag("portfolio", "profile");
  cacheLife("minutes");

  try {
    const doc = await sanityClient.fetch<Record<string, unknown> | null>(
      PROFILE_QUERY
    );
    if (!doc) return FALLBACK_PROFILE;

    return {
      name: String(doc.name || FALLBACK_PROFILE.name),
      brand: String(doc.brand || FALLBACK_PROFILE.brand),
      roleHeadline: String(doc.roleHeadline || FALLBACK_PROFILE.roleHeadline),
      heroLine1: String(doc.heroLine1 || FALLBACK_PROFILE.heroLine1),
      heroLine2: String(doc.heroLine2 || FALLBACK_PROFILE.heroLine2),
      heroSubline: String(doc.heroSubline || FALLBACK_PROFILE.heroSubline),
      email: String(doc.email || FALLBACK_PROFILE.email),
      phone: String(doc.phone || FALLBACK_PROFILE.phone),
      location: String(doc.location || FALLBACK_PROFILE.location),
      github: String(doc.github || FALLBACK_PROFILE.github),
      linkedin: String(doc.linkedin || FALLBACK_PROFILE.linkedin),
      education: doc.education
        ? {
            institution: String(
              (doc.education as Record<string, unknown>).institution ||
                FALLBACK_PROFILE.education.institution
            ),
            degree: String(
              (doc.education as Record<string, unknown>).degree ||
                FALLBACK_PROFILE.education.degree
            ),
            period: String(
              (doc.education as Record<string, unknown>).period ||
                FALLBACK_PROFILE.education.period
            ),
            cgpa: String(
              (doc.education as Record<string, unknown>).cgpa ||
                FALLBACK_PROFILE.education.cgpa
            ),
          }
        : FALLBACK_PROFILE.education,
      experience: Array.isArray(doc.experience)
        ? doc.experience.map((e: Record<string, unknown>) => ({
            role: String(e.role || ""),
            company: String(e.company || ""),
            period: String(e.period || ""),
            liveUrl: typeof e.liveUrl === "string" ? e.liveUrl : "",
            highlights: Array.isArray(e.highlights)
              ? e.highlights.map(String)
              : [],
          }))
        : FALLBACK_PROFILE.experience,
      honors: Array.isArray(doc.honors)
        ? doc.honors.map((h: Record<string, unknown>) => ({
            title: String(h.title || ""),
            detail: String(h.detail || ""),
            date: String(h.date || ""),
          }))
        : FALLBACK_PROFILE.honors,
      openSource: Array.isArray(doc.openSource)
        ? doc.openSource.map((o: Record<string, unknown>) => ({
            repo: String(o.repo || ""),
            role: String(o.role || ""),
            detail: String(o.detail || ""),
          }))
        : FALLBACK_PROFILE.openSource,
    };
  } catch {
    return FALLBACK_PROFILE;
  }
}
