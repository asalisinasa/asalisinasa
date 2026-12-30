import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { buildPageMetadata } from "@/app/_lib/seo";
import { sanityFetch } from "@/sanity/lib/live";
import { projectsPath } from "@/sanity/project-path";
import { projectsQuery } from "@/sanity/queries";
import type { ProjectsPage } from "@/sanity/types";

import { WorkSection } from "../../_sections/work/work-section";

const getProjectsPage = cache(async () => {
  const { data } = await sanityFetch({
    query: projectsQuery,
    tags: ["siteSettings", "pageHome", "project"],
    perspective: "published",
    stega: false
  });
  return data as ProjectsPage | null;
});

export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const [page, inherited] = await Promise.all([getProjectsPage(), parent]);

  return buildPageMetadata({
    path: projectsPath,
    type: "website",
    title: "Projects | Alina Stepanova",
    description: "Product engineering projects by Alina Stepanova.",
    seo: page?.seo,
    showInSearch: page?.showInSearch ?? false,
    inherited
  });
}

export default async function Projects() {
  if (process.env.NODE_ENV === "production") notFound();

  const page = await getProjectsPage();

  if (page?.projectsHidden) notFound();

  return (
    <main>
      <WorkSection projects={page?.projects ?? []} />
    </main>
  );
}
