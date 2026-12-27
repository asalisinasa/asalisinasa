import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { sanityFetch } from "@/sanity/lib/live";
import { projectsPath } from "@/sanity/project-path";
import { projectsQuery } from "@/sanity/queries";
import type { ProjectsPage } from "@/sanity/types";

import { WorkSection } from "../../_sections/work/work-section";

const title = "Projects | Alina Stepanova";
const description = "Project case studies by Alina Stepanova.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false },
  alternates: { canonical: projectsPath },
  openGraph: { title, description, url: projectsPath, type: "website" }
};

export default async function Projects() {
  if (process.env.NODE_ENV === "production") notFound();

  const { data } = await sanityFetch({
    query: projectsQuery,
    tags: ["siteSettings", "pageHome", "project"],
    perspective: "published",
    stega: false
  });
  const page = data as ProjectsPage | null;

  if (page?.projectsHidden) notFound();

  return (
    <main>
      <WorkSection projects={page?.projects ?? []} />
    </main>
  );
}
