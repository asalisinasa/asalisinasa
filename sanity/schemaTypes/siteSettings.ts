import { defineArrayMember, defineField, defineType } from "sanity";

import { navigationFile, navigationPage, navigationUrl } from "./navigation";
import { seoGroup, shareImageField } from "./seo";

export const siteSettings = defineType({
    name: "siteSettings",
    type: "document",
    title: "Site settings",
    groups: [seoGroup],
    fields: [
        defineField({
            name: "name",
            title: "Name",
            type: "string",
            validation: (r) => r.required(),
        }),
        defineField({
            name: "title",
            title: "Browser title",
            type: "string",
            description: "Default title for pages without their own.",
            group: "seo",
            validation: (r) => r.required(),
        }),
        defineField({
            name: "description",
            title: "Meta description",
            type: "text",
            rows: 3,
            description: "Default description for the home page.",
            group: "seo",
            validation: (r) => r.required(),
        }),
        defineField({
            name: "hideProjectsPage",
            title: "Hide Projects page",
            type: "boolean",
            description: "Publish this change to hide the project index. Individual projects have their own visibility setting.",
            initialValue: false,
        }),
        defineField({
            name: "navigation",
            title: "Navigation",
            type: "array",
            description: "Links in the window header, next to the window buttons. Drag to reorder.",
            of: [
                defineArrayMember({ type: navigationPage.name }),
                defineArrayMember({ type: navigationUrl.name }),
                defineArrayMember({ type: navigationFile.name }),
            ],
        }),
        defineField({
            ...shareImageField,
            title: "Default social image",
            description:
                "Used for pages without their own social or cover image, cropped to 1200 × 630.",
            group: "seo",
        }),
        defineField({
            name: "personName",
            title: "Full name",
            type: "string",
            description: "Your name in the structured data for search engines.",
            group: "seo",
        }),
        defineField({
            name: "showProjectsInSearch",
            title: "Show Projects page in search engines",
            type: "boolean",
            description: "Publish this change to remove noindex from the project index.",
            group: "seo",
            initialValue: false,
        }),
        defineField({
            name: "projectsSeo",
            title: "Projects page SEO",
            type: "seo",
            group: "seo",
        }),
    ],
    preview: { select: { title: "name" } },
});
