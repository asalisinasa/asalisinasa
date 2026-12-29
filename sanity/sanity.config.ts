import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import {
    defineDocuments,
    defineLocations,
    presentationTool,
} from "sanity/presentation";
import { visionTool } from "@sanity/vision";

import { projectPath } from "../src/sanity/project-path";
import { schemaTypes } from "./schemaTypes";
import { structure } from "./structure";
import { apiVersion, dataset, projectId } from "./env";

export default defineConfig({
    name: "asalisinasa-studio",
    title: "asalisinasa Studio",
    projectId,
    dataset,
    apiVersion,
    plugins: [
        structureTool({ structure }),
        presentationTool({
            resolve: {
                mainDocuments: defineDocuments([
                    {
                        route: "/projects/:slug",
                        filter: '_type == "project" && slug.current == $slug',
                    },
                ]),
                locations: {
                    project: defineLocations({
                        select: { title: "title", slug: "slug.current" },
                        resolve: (document) => ({
                            locations: document?.slug
                                ? [
                                      {
                                          title: document.title || "Project",
                                          href: projectPath(document.slug),
                                      },
                                  ]
                                : [],
                        }),
                    }),
                },
            },
            previewUrl: {
                origin:
                    process.env.SANITY_STUDIO_PREVIEW_ORIGIN || "http://localhost:3000",
                previewMode: {
                    enable: "/api/draft-mode/enable",
                },
            },
        }),
        visionTool(),
    ],
    schema: { types: schemaTypes },
});
