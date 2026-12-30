import { defineField, defineType, getPublishedId } from "sanity";

import { seoGroup } from "./seo";

export const project = defineType({
    name: "project",
    type: "document",
    title: "Project",
    groups: [seoGroup],
    fieldsets: [{ name: "hero", title: "Hero" }],
    fields: [
        defineField({
            name: "slug",
            title: "Slug",
            type: "slug",
            options: { source: "title" },
            description: "URL segment in /projects/<slug>/",
            validation: (r) =>
                r.required().custom((slug) => {
                    if (!slug) return true;

                    const { current } = slug;
                    return current && !/[/\\]|^\.{1,2}$/.test(current)
                        ? true
                        : "Enter a single URL segment.";
                }),
        }),
        defineField({
            name: "hiddenFromSite",
            title: "Hide from website",
            type: "boolean",
            description: "Publish this change to hide the project page and remove it from listings and the sitemap.",
            initialValue: false,
        }),
        defineField({
            name: "title",
            title: "Title",
            type: "string",
            fieldset: "hero",
            validation: (r) => r.required(),
        }),
        defineField({
            name: "description",
            title: "Description",
            type: "array",
            of: [{ type: "block", styles: [{ title: "Normal", value: "normal" }] }],
            description: "Short summary shown under the project title",
            fieldset: "hero",
        }),
        defineField({
            name: "hero",
            title: "Cover image",
            type: "image",
            fieldset: "hero",
            options: { hotspot: true },
            fields: [
                defineField({
                    name: "alt",
                    title: "Alternative text",
                    type: "string",
                    validation: (r) => r.required(),
                }),
            ],
        }),
        defineField({
            name: "richtext",
            title: "Article body",
            type: "array",
            of: [
                { type: "block" },
                {
                    type: "image",
                    title: "Image",
                    validation: (r) => r.assetRequired(),
                    fields: [
                        defineField({
                            name: "alt",
                            title: "Alternative text",
                            type: "string",
                            validation: (r) => r.required(),
                        }),
                    ],
                    preview: { select: { title: "alt", media: "asset" } },
                },
                {
                    name: "video",
                    title: "Video",
                    type: "file",
                    options: { accept: "video/mp4,video/webm" },
                    validation: (r) => r.assetRequired(),
                    fields: [
                        defineField({
                            name: "title",
                            title: "Video title",
                            type: "string",
                            validation: (r) => r.required(),
                        }),
                        defineField({
                            name: "captions",
                            title: "English captions (WebVTT)",
                            type: "file",
                            options: { accept: ".vtt" },
                        }),
                    ],
                    preview: { select: { title: "title", subtitle: "asset.originalFilename" } },
                },
            ],
        }),
        defineField({
            name: "technologies",
            title: "Built with",
            type: "array",
            of: [{ type: "string" }],
            options: { layout: "tags" },
            description: "Technologies shown in the Built with section of this project",
            validation: (r) => r.unique(),
        }),
        defineField({
            name: "nextProject",
            title: "Next project",
            type: "reference",
            to: [{ type: "project" }],
            weak: true,
            description: "Project linked in the call to action at the end of the page",
            options: {
                filter: ({ document }) => ({
                    filter: "_id != $currentId && defined(slug.current)",
                    params: { currentId: getPublishedId(document._id) },
                }),
            },
        }),
        defineField({
            name: "tags",
            title: "Tags (green)",
            type: "array",
            of: [{ type: "string" }],
            options: { layout: "tags" },
        }),
        defineField({
            name: "accentTags",
            title: "Accent tags (pink)",
            type: "array",
            of: [{ type: "string" }],
            options: { layout: "tags" },
        }),
        defineField({
            name: "showInSearch",
            title: "Show in search engines",
            type: "boolean",
            description: "Publish this change to remove noindex and add the project to the sitemap.",
            group: "seo",
            initialValue: false,
        }),
        defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
    ],
    preview: { select: { title: "title", subtitle: "slug.current", media: "hero" } },
});
