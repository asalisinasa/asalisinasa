import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { buildPageMetadata } from "@/app/_lib/seo";
import { siteUrl } from "@/app/_lib/site-url";
import { sanityFetch } from "@/sanity/lib/live";
import { homeSeoQuery } from "@/sanity/queries";
import type { HomeSeo } from "@/sanity/types";
import { Container } from "@/ui/container";

import { getHomePage } from "./_components/home-window";

const getHomeSeo = cache(async () => {
  const { data } = await sanityFetch({
    query: homeSeoQuery,
    tags: ["siteSettings", "pageHome", "profile", "whoamiSection"],
    stega: false
  });
  return data as HomeSeo | null;
});

export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const [home, inherited] = await Promise.all([getHomeSeo(), parent]);

  return buildPageMetadata({
    path: "/",
    type: "website",
    title: inherited.title?.absolute ?? "",
    description: inherited.description,
    seo: home?.seo,
    showInSearch: !home?.hideFromSearch,
    inherited
  });
}

function buildJsonLd(home: HomeSeo | null) {
  const url = `${siteUrl}/`;
  const personId = `${url}#person`;
  const personName = home?.personName?.trim() || "Alina Stepanova";
  const sameAs = home?.socialLinks?.filter((href) =>
    /^https?:\/\//i.test(href)
  );

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        url,
        name: home?.siteName || personName,
        author: { "@id": personId }
      },
      {
        "@type": "Person",
        "@id": personId,
        url,
        name: personName,
        jobTitle: home?.role || undefined,
        sameAs: sameAs?.length ? sameAs : undefined
      }
    ]
  };
}

export default async function Home() {
  const [page, home] = await Promise.all([getHomePage(), getHomeSeo()]);
  if (page?.homeHidden) notFound();

  if (!page?.sections?.length && !page?.profile) {
    return <Container aria-label="Profile content is not yet published" />;
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(buildJsonLd(home)).replace(/</g, "\\u003c")
      }}
    />
  );
}
