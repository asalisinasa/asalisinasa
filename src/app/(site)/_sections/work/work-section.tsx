import { createImageUrlBuilder } from "@sanity/image-url";
import Image from "next/image";

import { sanityDataset, sanityProjectId } from "@/sanity/env";
import { projectPath } from "@/sanity/project-path";
import type { ProjectSummary } from "@/sanity/types";

import { ProjectCardLink } from "./project-card-link";

import styles from "./work-section.module.css";

const imageBuilder = createImageUrlBuilder({
  projectId: sanityProjectId,
  dataset: sanityDataset
});
const coverWidth = 1120;
const coverHeight = 700;

export function WorkSection({ projects }: { projects: ProjectSummary[] }) {
  const wideColumns = projects.length === 4 || projects.length >= 6 ? 3 : 2;

  return (
    <section className={styles.section} aria-labelledby="projects-heading">
      <header className={styles.intro}>
        <h1 className={styles.heading} id="projects-heading">
          Projects
        </h1>
        <p>Selected projects from my work in product engineering.</p>
      </header>
      {projects.length ? (
        <ul className={styles.grid} data-wide-columns={wideColumns} role="list">
          {projects.map(({ slug, title, description, hero }) => {
            const titleId = `project-title-${slug}`;
            const actionId = `project-action-${slug}`;

            return (
              <li key={slug}>
                <ProjectCardLink href={projectPath(slug)} labelledBy={`${titleId} ${actionId}`}>
                  {hero?.asset && (
                    <Image
                      className={styles.cover}
                      src={imageBuilder
                        .image({ ...hero, asset: hero.asset })
                        .size(coverWidth, coverHeight)
                        .url()}
                      alt={hero.alt ?? ""}
                      width={coverWidth}
                      height={coverHeight}
                      sizes="auto, (width < 768px) calc(100vw - 24px), (width < 1160px) 50vw, 560px"
                    />
                  )}
                  <div className={styles.cardContent}>
                    <h2 className={styles.cardTitle} id={titleId}>
                      {title}
                    </h2>
                    {description?.trim() && (
                      <p className={styles.cardDesc}>{description}</p>
                    )}
                    <span className={styles.cardAction} id={actionId}>
                      View project <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </ProjectCardLink>
              </li>
            );
          })}
        </ul>
      ) : (
        <p>No projects published yet.</p>
      )}
    </section>
  );
}
