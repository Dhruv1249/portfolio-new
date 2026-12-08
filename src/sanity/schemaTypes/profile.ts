import { defineField, defineType } from "sanity";

export const profileType = defineType({
  name: "profile",
  title: "Profile & Bio",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Name", type: "string" }),
    defineField({ name: "brand", title: "Brand Wordmark", type: "string" }),
    defineField({ name: "roleHeadline", title: "Role Headline", type: "string" }),
    defineField({ name: "heroLine1", title: "Hero Line 1", type: "string" }),
    defineField({ name: "heroLine2", title: "Hero Line 2", type: "string" }),
    defineField({ name: "heroSubline", title: "Hero Subline", type: "text", rows: 2 }),
    defineField({ name: "email", title: "Email", type: "string" }),
    defineField({ name: "phone", title: "Phone", type: "string" }),
    defineField({ name: "location", title: "Location", type: "string" }),
    defineField({ name: "github", title: "GitHub URL", type: "url" }),
    defineField({ name: "linkedin", title: "LinkedIn URL", type: "url" }),
    defineField({
      name: "education",
      title: "Education",
      type: "object",
      fields: [
        defineField({ name: "institution", title: "Institution", type: "string" }),
        defineField({ name: "degree", title: "Degree", type: "string" }),
        defineField({ name: "period", title: "Period", type: "string" }),
        defineField({ name: "cgpa", title: "CGPA", type: "string" }),
      ],
    }),
    defineField({
      name: "experience",
      title: "Experience",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "role", title: "Role", type: "string" }),
            defineField({ name: "company", title: "Company", type: "string" }),
            defineField({ name: "period", title: "Period", type: "string" }),
            defineField({ name: "liveUrl", title: "Live URL", type: "url" }),
            defineField({
              name: "highlights",
              title: "Highlights",
              type: "array",
              of: [{ type: "string" }],
            }),
          ],
        },
      ],
    }),
    defineField({
      name: "honors",
      title: "Honors & Certifications",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "title", title: "Title", type: "string" }),
            defineField({ name: "detail", title: "Detail", type: "text", rows: 2 }),
            defineField({ name: "date", title: "Date", type: "string" }),
          ],
        },
      ],
    }),
    defineField({
      name: "openSource",
      title: "Open Source Contributions",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "repo", title: "Repository", type: "string" }),
            defineField({ name: "role", title: "Role", type: "string" }),
            defineField({ name: "detail", title: "Detail", type: "text", rows: 2 }),
          ],
        },
      ],
    }),
  ],
});
