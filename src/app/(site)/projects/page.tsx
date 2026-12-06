import type { Metadata } from "next";
import Link from "next/link";

import { sanityFetch } from "@/sanity/lib/live";
import { projectsPath } from "@/sanity/project-path";
import { projectsQuery } from "@/sanity/queries";
import type { ProjectSummary } from "@/sanity/types";
import { Container } from "@/ui/container";
import { ThemeToggle } from "@/ui/theme";
import { LayoutWindow } from "@/widgets-ui/layout-window";

import { WorkSection } from "../_sections/work/work-section";
import styles from "../navigation.module.css";

const title = "Projects | Alina Stepanova";
const description = "Project case studies by Alina Stepanova.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: projectsPath },
  openGraph: { title, description, url: projectsPath, type: "website" }
};

export default async function Projects() {
  const { data } = await sanityFetch({
    query: projectsQuery,
    tags: ["project"],
    perspective: "published",
    stega: false
  });
  const projects = (data as ProjectSummary[] | null) ?? [];

  return (
    <Container>
      <LayoutWindow>
        <LayoutWindow.Header>
          <Link className={styles.link} href="/">
            <span aria-hidden="true">←</span> Home
          </Link>
          <ThemeToggle />
        </LayoutWindow.Header>
        <LayoutWindow.Main>
          <WorkSection projects={projects} />
        </LayoutWindow.Main>
      </LayoutWindow>
    </Container>
  );
}
