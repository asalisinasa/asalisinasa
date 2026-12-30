import { defineQuery } from "next-sanity";

import type { HomePage, SiteSettings } from "./types";

const visibleOnSite = `hiddenFromSite != true`;
const homePage = `*[_type == "pageHome" && _id == "pageHome"][0]`;
const siteSettings = `*[_type == "siteSettings" && _id == "siteSettings"][0]`;
const pageVisibility = `
    "homeHidden": ${homePage}.hiddenFromSite == true,
    "projectsHidden": ${siteSettings}.hideProjectsPage == true
`;

const seoFields = `{
    title,
    description,
    socialTitle,
    socialDescription,
    shareImage,
    canonicalUrl,
    "noFollow": noFollow == true
}`;

export const pageVisibilityQuery = defineQuery(`{ ${pageVisibility} }`);

export const siteSettingsQuery = defineQuery(`
    ${siteSettings} {
        name,
        title,
        description,
        shareImage
    }
`);

export const homeSeoQuery = defineQuery(`
    {
        "seo": ${homePage}.seo ${seoFields},
        "hideFromSearch": ${homePage}.hideFromSearch == true,
        "siteName": ${siteSettings}.name,
        "personName": ${siteSettings}.personName,
        "role": (${homePage}.sections[]->)[_type == "whoamiSection" && ${visibleOnSite}][0].role,
        "socialLinks": *[_type == "profile" && _id == "profile" && hideConnectSection != true][0].links[kind == "social"].href
    }
`);

export const homePageQuery = defineQuery(`
    ${homePage} {
        ${pageVisibility},
        title,
        "navigation": ${siteSettings}.navigation[] {
            _type,
            _key,
            label,
            "href": select(
                _type == "navigationPage" => path,
                _type == "navigationUrl" => url,
                _type == "navigationFile" => file.asset->url + "?dl="
            )
        },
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
        "homeHiddenFromSearch": ${homePage}.hideFromSearch == true,
        "homeCanonicalUrl": ${homePage}.seo.canonicalUrl,
        "documents": *[_id in ["siteSettings", "pageHome", "profile"]] {
            _updatedAt
        },
        "sections": ${homePage}.sections[]-> {
            _updatedAt
        },
        "projects": *[_type == "project" && ${visibleOnSite} && showInSearch == true && defined(slug.current) && slug.current != ""] {
            "slug": slug.current,
            "canonicalUrl": seo.canonicalUrl,
            _updatedAt
        }
    }
`);

export const projectsQuery = defineQuery(`
    {
        ${pageVisibility},
        "seo": ${siteSettings}.projectsSeo ${seoFields},
        "showInSearch": ${siteSettings}.showProjectsInSearch == true,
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
        "seo": seo ${seoFields},
        "showInSearch": showInSearch == true,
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
