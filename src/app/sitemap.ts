import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { sanityFetch } from "@/sanity/lib/live";
import { sitemapQuery } from "@/sanity/queries";
import type { SitemapData } from "@/sanity/types";

import { siteUrl } from "./_lib/site-url";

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

  return updatedAt?.homeHidden ? [] : [{ url: `${siteUrl}/`, lastModified }];
}
