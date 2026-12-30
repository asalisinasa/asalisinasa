import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { sanityFetch } from "@/sanity/lib/live";
import { projectPath } from "@/sanity/project-path";
import { sitemapQuery } from "@/sanity/queries";
import type { SitemapData } from "@/sanity/types";

import { siteUrl } from "./_lib/site-url";

function isCanonical(url: string, canonicalUrl: string | null | undefined) {
  return !canonicalUrl || canonicalUrl === url;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const { data } = await sanityFetch({
    query: sitemapQuery,
    tags: [
      "siteSettings",
      "pageHome",
      "profile",
      "whoamiSection",
      "tagGroupsSection",
      "project"
    ],
    perspective: "published",
    stega: false
  });
  const updatedAt = data as SitemapData | null;
  const timestamps = [
    ...(updatedAt?.documents ?? []),
    ...(updatedAt?.sections ?? [])
  ]
    .map((document) => Date.parse(document._updatedAt))
    .filter(Number.isFinite);
  const lastModified = timestamps.length
    ? new Date(Math.max(...timestamps))
    : undefined;

  const homeUrl = `${siteUrl}/`;
  const showHome =
    !updatedAt?.homeHidden &&
    !updatedAt?.homeHiddenFromSearch &&
    isCanonical(homeUrl, updatedAt?.homeCanonicalUrl);
  const projects = (updatedAt?.projects ?? []).flatMap(
    ({ slug, canonicalUrl, _updatedAt }) => {
      const url = `${siteUrl}${projectPath(slug)}`;
      return isCanonical(url, canonicalUrl)
        ? [{ url, lastModified: _updatedAt }]
        : [];
    }
  );

  return [...(showHome ? [{ url: homeUrl, lastModified }] : []), ...projects];
}
