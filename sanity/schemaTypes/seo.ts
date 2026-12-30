import { defineField, defineType } from "sanity";

export const seoGroup = { name: "seo", title: "SEO" };

export const shareImageField = defineField({
    name: "shareImage",
    title: "Social image",
    type: "image",
    description: "Preview image for social networks, cropped to 1200 × 630.",
    options: { hotspot: true },
    fields: [
        defineField({
            name: "alt",
            title: "Alternative text",
            type: "string",
            validation: (r) => r.required(),
        }),
    ],
});

export const seo = defineType({
    name: "seo",
    type: "object",
    title: "SEO",
    fields: [
        defineField({
            name: "title",
            title: "Meta title",
            type: "string",
            description: "Leave empty to use the default title of this page.",
            validation: (r) => r.max(60).warning("Search engines may cut titles over 60 characters."),
        }),
        defineField({
            name: "description",
            title: "Meta description",
            type: "text",
            rows: 3,
            description: "Leave empty to use the default description of this page.",
            validation: (r) =>
                r.max(160).warning("Search engines may cut descriptions over 160 characters."),
        }),
        defineField({
            name: "socialTitle",
            title: "Social title",
            type: "string",
            description: "Leave empty to use the meta title.",
        }),
        defineField({
            name: "socialDescription",
            title: "Social description",
            type: "text",
            rows: 3,
            description: "Leave empty to use the meta description.",
        }),
        shareImageField,
        defineField({
            name: "canonicalUrl",
            title: "Canonical URL",
            type: "url",
            description:
                "Only for content first published elsewhere. Leave empty to use this page's own address.",
            validation: (r) => r.uri({ scheme: ["https"] }),
        }),
        defineField({
            name: "noFollow",
            title: "Do not follow links",
            type: "boolean",
            description: "Ask search engines not to follow links on this page (nofollow).",
            initialValue: false,
        }),
    ],
});
