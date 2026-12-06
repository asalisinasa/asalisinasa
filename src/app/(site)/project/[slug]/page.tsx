import { createImageUrlBuilder } from "@sanity/image-url";
import type { Metadata, ResolvingMetadata } from "next";
import { PortableText, type PortableTextComponents } from "next-sanity";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import { sanityDataset, sanityProjectId } from "@/sanity/env";
import { sanityFetch } from "@/sanity/lib/live";
import { projectPath, projectsPath } from "@/sanity/project-path";
import { projectPageQuery } from "@/sanity/queries";
import type { ArticleImage, ArticleVideo, ProjectPage } from "@/sanity/types";

import { ProjectHeader } from "./project-header";
import styles from "./project-page.module.css";

const imageBuilder = createImageUrlBuilder({
  projectId: sanityProjectId,
  dataset: sanityDataset
});
const coverWidth = 1600;
const coverHeight = 900;

const bodyComponents: PortableTextComponents = {
  block: {
    h1: ({ children }) => <h2>{children}</h2>
  },
  types: {
    image: ({ value }: { value: ArticleImage }) => {
      if (!value.asset || !value.dimensions) return null;

      const { width, height } = value.dimensions;
      const { left = 0, right = 0, top = 0, bottom = 0 } = value.crop ?? {};
      return (
        <Image
          src={imageBuilder.image(value).width(1600).fit("max").url()}
          width={Math.max(1, Math.round(width * (1 - left - right)))}
          height={Math.max(1, Math.round(height * (1 - top - bottom)))}
          sizes="(max-width: 720px) 100vw, 66ch"
          alt={value.alt ?? ""}
        />
      );
    },
    video: ({ value }: { value: ArticleVideo }) =>
      value.url ? (
        <video
          aria-label={value.title}
          src={value.url}
          controls
          playsInline
          preload="metadata"
          crossOrigin={value.captionsUrl ? "anonymous" : undefined}
        >
          {value.captionsUrl && (
            <track kind="captions" src={value.captionsUrl} srcLang="en" label="English" />
          )}
        </video>
      ) : null
  }
};

const getProject = cache(async (slug: string): Promise<ProjectPage> => {
  const { data } = await sanityFetch({
    query: projectPageQuery,
    params: { slug },
    tags: ["project"],
    stega: false
  });
  const project = data as ProjectPage | null;

  if (!project) notFound();

  return project;
});

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  const { title, hero } = project;
  const description = project.description?.replace(/\s+/g, " ").trim() || undefined;
  const url = projectPath(slug);
  const inherited = await parent;
  const images = hero?.asset
    ? [
        {
          url: imageBuilder
            .image({ ...hero, asset: hero.asset })
            .size(1200, 630)
            .url(),
          width: 1200,
          height: 630,
          alt: hero.alt ?? ""
        }
      ]
    : undefined;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: inherited.openGraph?.siteName,
      title,
      description,
      images: images ?? inherited.openGraph?.images
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images ?? inherited.twitter?.images
    }
  };
}

export default async function Project({ params }: Props) {
  const { slug } = await params;
  const { title, description, descriptionBlocks, hero, tags, accentTags, body, nextProject } =
    await getProject(slug);

  return (
    <div className={styles.page}>
      <ProjectHeader />
      <main>
        <article className={styles.project}>
          <header className={styles.hero}>
            <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
              <ol role="list">
                <li>
                  <Link href={projectsPath}>Projects</Link>
                  <span aria-hidden="true">→</span>
                </li>
                <li aria-current="page">{title}</li>
              </ol>
            </nav>
            <h1 className={styles.title}>{title}</h1>
            {description?.trim() && (
              <div className={styles.summary}>
                {descriptionBlocks ? (
                  <PortableText value={descriptionBlocks} />
                ) : (
                  <p>{description}</p>
                )}
              </div>
            )}
            {hero?.asset && (
              <Image
                className={styles.cover}
                src={imageBuilder
                  .image({ ...hero, asset: hero.asset })
                  .size(coverWidth, coverHeight)
                  .url()}
                width={coverWidth}
                height={coverHeight}
                sizes="(max-width: 1160px) 100vw, 1120px"
                alt={hero.alt ?? ""}
                preload
              />
            )}
          </header>
          {body?.length ? (
            <div className={styles.body}>
              <PortableText value={body} components={bodyComponents} />
            </div>
          ) : null}
          {Boolean(tags?.length || accentTags?.length) && (
            <ul className={styles.tags} role="list" aria-label="Project tags">
              {tags?.map((tag) => (
                <li key={`tag-${tag}`} className={styles.tag}>
                  {tag}
                </li>
              ))}
              {accentTags?.map((tag) => (
                <li
                  key={`accent-${tag}`}
                  className={`${styles.tag} ${styles.tagPink}`}
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </article>
        {nextProject?.slug && nextProject.slug !== slug && (
          <nav aria-label="Project navigation">
            <Link
              className={styles.nextProject}
              href={projectPath(nextProject.slug)}
            >
              <span className={styles.nextLabel}>Next project</span>
              <span className={styles.nextTitle}>{nextProject.title}</span>
              <span className={styles.nextArrow} aria-hidden="true">
                →
              </span>
            </Link>
          </nav>
        )}
      </main>
    </div>
  );
}
