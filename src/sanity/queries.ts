import { defineQuery } from "next-sanity";

import type { HomePage, SiteSettings } from "./types";

const visibleOnSite = `hiddenFromSite != true`;
const homePage = `*[_type == "pageHome" && _id == "pageHome"][0]`;
const siteSettings = `*[_type == "siteSettings" && _id == "siteSettings"][0]`;
const pageVisibility = `
    "homeHidden": ${homePage}.hiddenFromSite == true,
    "projectsHidden": ${siteSettings}.hideProjectsPage == true
`;

export const pageVisibilityQuery = defineQuery(`{ ${pageVisibility} }`);

export const siteSettingsQuery = defineQuery(`
    ${siteSettings} {
        name,
        title,
        description
    }
`);

export const homePageQuery = defineQuery(`
    ${homePage} {
        ${pageVisibility},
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
            "featuredProjects": (featuredProjects[]->)[defined(_id) && ${visibleOnSite}] {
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
        ${pageVisibility},
        "documents": *[_id in ["siteSettings", "pageHome", "profile"]] {
            _updatedAt
        },
        "sections": ${homePage}.sections[]-> {
            _updatedAt
        },
        "projects": *[_type == "project" && ${visibleOnSite} && defined(slug.current) && slug.current != ""] {
            "slug": slug.current,
            _updatedAt
        }
    }
`);

export const projectsQuery = defineQuery(`
    {
        ${pageVisibility},
        "projects": *[_type == "project" && ${visibleOnSite} && defined(slug.current) && slug.current != ""] | order(lower(title) asc) {
            "slug": slug.current,
            title,
            "description": select(defined(description[]) => pt::text(description), description),
            hero
        }
    }
`);

export const projectPageQuery = defineQuery(`
    *[_type == "project" && slug.current == $slug && ${visibleOnSite}][0] {
        ${pageVisibility},
        title,
        "description": select(defined(description[]) => pt::text(description), description),
        "descriptionBlocks": description[],
        hero,
        tags,
        accentTags,
        technologies,
        "body": richtext[] {
            ...,
            _type == "image" => { "dimensions": asset->metadata.dimensions },
            _type == "video" => { "url": asset->url, "captionsUrl": captions.asset->url }
        },
        "nextProject": select(nextProject->hiddenFromSite != true => nextProject->{
            title,
            "slug": slug.current
        })
    }
`);

export type SiteSettingsResult = SiteSettings;
export type HomePageResult = HomePage;
