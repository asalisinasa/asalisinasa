import Link from "next/link";

import { projectPath } from "@/sanity/project-path";
import type { ProjectSummary } from "@/sanity/types";

import styles from "./work-section.module.css";

export function WorkSection({ projects }: { projects: ProjectSummary[] }) {
  return (
    <section className={styles.section} aria-labelledby="projects-heading">
      <h1 className={styles.heading} id="projects-heading">
        Projects
      </h1>
      {projects.length ? (
        <ul className={styles.grid} role="list">
          {projects.map(({ slug, title, description }) => (
            <li key={slug}>
              <Link className={styles.card} href={projectPath(slug)}>
                <div>
                  <h2 className={styles.cardTitle}>{title}</h2>
                  {description?.trim() && (
                    <p className={styles.cardDesc}>{description}</p>
                  )}
                </div>
                <span className={styles.arrow} aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>No projects published yet.</p>
      )}
    </section>
  );
}
