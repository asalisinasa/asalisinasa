import { defineField, defineType } from "sanity";

const labelField = defineField({
    name: "label",
    title: "Label",
    type: "string",
    validation: (r) => r.required(),
});

export const navigationPage = defineType({
    name: "navigationPage",
    type: "object",
    title: "Site page",
    fields: [
        labelField,
        defineField({
            name: "path",
            title: "Path",
            type: "string",
            description:
                "Path of an existing page, e.g. /projects/. The link to /projects/ stays hidden while that page is unavailable.",
            validation: (r) =>
                r
                    .required()
                    .regex(/^\/(?!\/)[^\s\\]*$/, { name: "path starting with a single /" }),
        }),
    ],
    preview: { select: { title: "label", subtitle: "path" } },
});

export const navigationUrl = defineType({
    name: "navigationUrl",
    type: "object",
    title: "External link or email",
    fields: [
        labelField,
        defineField({
            name: "url",
            title: "URL",
            type: "url",
            description: "https://… or mailto:name@example.com",
            validation: (r) => r.required().uri({ scheme: ["https", "http", "mailto"] }),
        }),
    ],
    preview: { select: { title: "label", subtitle: "url" } },
});

export const navigationFile = defineType({
    name: "navigationFile",
    type: "object",
    title: "File download",
    fields: [
        labelField,
        defineField({
            name: "file",
            title: "File",
            type: "file",
            description: "Downloads under the name of the uploaded file.",
            validation: (r) => r.required().assetRequired(),
        }),
    ],
    preview: { select: { title: "label", subtitle: "file.asset.originalFilename" } },
});
