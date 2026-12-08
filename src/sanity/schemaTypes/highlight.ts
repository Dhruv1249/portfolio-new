import { defineField, defineType } from "sanity";

export const highlightType = defineType({
  name: "highlight",
  title: "Menu Milestone Card",
  type: "document",
  fields: [
    defineField({
      name: "badge",
      title: "Badge",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "subtitle",
      title: "Subtitle",
      type: "string",
    }),
    defineField({
      name: "href",
      title: "Link Path (e.g. /work/calyx)",
      type: "string",
      initialValue: "/work",
    }),
    defineField({
      name: "sortOrder",
      title: "Sort Order",
      type: "number",
      initialValue: 1,
    }),
  ],
});
