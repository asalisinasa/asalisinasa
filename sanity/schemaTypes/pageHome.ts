import { defineArrayMember, defineField, defineType } from "sanity";

import { seoGroup } from "./seo";

export const pageHome = defineType({
    name: "pageHome",
    type: "document",
    title: "Home page",
    groups: [seoGroup],
    fields: [
        defineField({
            name: "hiddenFromSite",
            title: "Hide from website",
            type: "boolean",
            description: "Publish this change to hide the home page and remove it from the sitemap.",
            initialValue: false,
        }),
        defineField({
            name: "title",
            title: "Title",
            type: "string",
            initialValue: "Home",
            validation: (r) => r.required(),
        }),
        defineField({
            name: "sections",
            title: "Sections",
            type: "array",
            description:
                "Optional home sections. Add, remove, and reorder whoami / tag groups sections.",
            of: [
                defineArrayMember({
                    type: "reference",
                    name: "whoamiSection",
                    title: "Whoami section",
                    to: [{ type: "whoamiSection" }],
                }),
                defineArrayMember({
                    type: "reference",
                    name: "tagGroupsSection",
                    title: "Tag groups section",
                    to: [{ type: "tagGroupsSection" }],
                }),
            ],
            validation: (r) => r.unique(),
        }),
        defineField({
            name: "hideFromSearch",
            title: "Hide from search engines",
            type: "boolean",
            description: "Publish this change to add noindex and remove the home page from the sitemap.",
            group: "seo",
            initialValue: false,
        }),
        defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
    ],
    preview: {
        select: { title: "title" },
        prepare({ title }) {
            return { title: title || "Home" };
        },
    },
});
