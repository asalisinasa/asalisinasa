import { defineQuery } from "next-sanity";

import type { HomePage, SiteSettings } from "./types";

const visibleOnSite = `hiddenFromSite != true`;

export const siteSettingsQuery = defineQuery(`
    *[_type == "siteSettings" && _id == "siteSettings"][0] {
        name,
        title,
        description
    }
`);

export const homePageQuery = defineQuery(`
    *[_type == "pageHome" && _id == "pageHome"][0] {
        title,
        "sections": (sections[]->)[defined(_id) && ${visibleOnSite}] {
            _type,
            _id,
            "slug": slug.current,
            title,
            ariaLabel,
            _type == "whoamiSection" => {
                name,
                role
            },
            _type == "tagGroupsSection" => {
                groups[] {
                    _key,
                    title,
                    tone,
                    skills
                }
            }
        },
        "profile": *[_type == "profile" && _id == "profile"][0] {
            uptime,
            currentFocus,
            status,
            "links": select(hideConnectSection != true => links[] {
                label,
                href,
                kind
            }),
            "featuredProjects": featuredProjects[]-> {
                "slug": slug.current,
                title,
                "description": select(defined(description[]) => pt::text(description), description),
                tags,
                accentTags
            }
        }
    }
`);

export const sitemapQuery = defineQuery(`
    {
        "documents": *[_id in ["siteSettings", "pageHome", "profile"]] {
            _updatedAt
        },
        "sections": *[_id == "pageHome"][0].sections[]-> {
            _updatedAt
        },
        "projects": *[_type == "project" && defined(slug.current)] {
            "slug": slug.current,
            _updatedAt
        }
    }
`);

export const projectsQuery = defineQuery(`
    *[_type == "project" && defined(slug.current) && slug.current != ""] | order(lower(title) asc) {
        "slug": slug.current,
        title,
        "description": select(defined(description[]) => pt::text(description), description)
    }
`);

export const projectPageQuery = defineQuery(`
    *[_type == "project" && slug.current == $slug][0] {
        title,
        "description": select(defined(description[]) => pt::text(description), description),
        "descriptionBlocks": description[],
        hero,
        tags,
        accentTags,
        "body": richtext[] {
            ...,
            _type == "image" => { "dimensions": asset->metadata.dimensions },
            _type == "video" => { "url": asset->url, "captionsUrl": captions.asset->url }
        },
        nextProject-> {
            title,
            "slug": slug.current
        }
    }
`);

export type SiteSettingsResult = SiteSettings;
export type HomePageResult = HomePage;
