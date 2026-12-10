import { defineField, defineType } from "sanity";

export const projectType = defineType({
  name: "project",
  title: "Project",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "sortOrder",
      title: "Sort Order",
      type: "number",
      initialValue: 1,
    }),
    defineField({
      name: "featured",
      title: "Show in Homepage Pill Stack",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "shortTag",
      title: "Short Tag",
      type: "string",
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: ["Systems & Rust", "AI & ML", "Cloud & K8s", "Full Stack"],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "timeline",
      title: "Timeline",
      type: "string",
    }),
    defineField({
      name: "role",
      title: "Role",
      type: "string",
    }),
    defineField({
      name: "summary",
      title: "Short Summary",
      type: "text",
      rows: 2,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "editorialIntro",
      title: "Editorial Intro (Case Study)",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "disciplines",
      title: "Disciplines",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "stack",
      title: "Tech Stack",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "coverImage",
      title: "Cover Artwork",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "fallbackImagePath",
      title: "Fallback Local Image Path",
      type: "string",
      description: "Optional local path (e.g. /images/work-kernel.jpg)",
    }),
    defineField({
      name: "layoutVariant",
      title: "Homepage Hover Layout",
      type: "string",
      options: {
        list: [
          { title: "Layout 1 (Bottom-Right Card)", value: "layoutType1" },
          { title: "Layout 2 (Top-Right Card)", value: "layoutType2" },
          { title: "Layout 3 (Bottom-Left Card)", value: "layoutType3" },
        ],
      },
      initialValue: "layoutType1",
    }),
    defineField({
      name: "shaderPrimaryHex",
      title: "Accent Color (Hex)",
      type: "string",
      initialValue: "#584dff",
    }),
    defineField({
      name: "shaderSecondaryHex",
      title: "Secondary Ambient Color (Hex)",
      type: "string",
      initialValue: "#100037",
    }),
    defineField({
      name: "githubUrl",
      title: "GitHub URL",
      type: "url",
    }),
    defineField({
      name: "liveUrl",
      title: "Live Demo URL",
      type: "url",
    }),
    defineField({
      name: "mockupType",
      title: "Interactive Mockup Preset",
      type: "string",
      options: {
        list: [
          "kernel",
          "prtracker",
          "calyx",
          "overleaf",
          "escom",
          "jobcruiser",
          "marketplace",
          "k8s",
          "varanasi",
          "acersense",
        ],
      },
      initialValue: "kernel",
    }),
    defineField({
      name: "mockupCaption",
      title: "Mockup Caption",
      type: "string",
    }),
    defineField({
      name: "showMockupHero",
      title: "Overlay Interactive Mockup on Hero",
      type: "boolean",
      initialValue: false,
      description:
        "Enable for abstract/infra projects without a live UI screenshot (e.g. Kubernetes operators).",
    }),
    defineField({
      name: "gallery",
      title: "Additional Screenshots Gallery",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "image",
              title: "Screenshot",
              type: "image",
              options: { hotspot: true },
            }),
            defineField({
              name: "caption",
              title: "Caption",
              type: "string",
            }),
          ],
        },
      ],
    }),
    defineField({
      name: "metrics",
      title: "Measured Impact Metrics",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "value", title: "Value", type: "string" }),
            defineField({ name: "label", title: "Label", type: "string" }),
          ],
        },
      ],
    }),
    defineField({
      name: "sections",
      title: "Architecture Narrative Sections",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "title", title: "Section Title", type: "string" }),
            defineField({ name: "body", title: "Body", type: "text", rows: 4 }),
          ],
        },
      ],
    }),
  ],
  orderings: [
    {
      title: "Sort Order",
      name: "sortOrderAsc",
      by: [{ field: "sortOrder", direction: "asc" }],
    },
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "category",
      media: "coverImage",
    },
  },
});
