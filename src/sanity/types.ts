import type { SanityImageObject } from "@sanity/image-url";
import type { PortableTextBlock } from "next-sanity";

export type PageVisibility = {
  homeHidden: boolean;
  projectsHidden: boolean;
};

export type ImageWithAlt = Partial<SanityImageObject> & { alt?: string };

export type Seo = {
  title: string | null;
  description: string | null;
  socialTitle: string | null;
  socialDescription: string | null;
  shareImage: ImageWithAlt | null;
  canonicalUrl: string | null;
  noFollow: boolean;
};

type SearchSettings = {
  seo: Seo | null;
  showInSearch: boolean;
};

export type ProfileLink = {
  label: string;
  href: string;
  kind: "primary" | "social" | "archive" | null;
};

export type NavigationItem = {
  _type: "navigationPage" | "navigationUrl" | "navigationFile";
  _key: string;
  label: string | null;
  href: string | null;
};

export type SkillGroup = {
  _key?: string;
  title: string;
  tone: "green" | "pink" | null;
  skills: string[] | null;
};

export type Project = {
  slug: { current: string; _type: "slug" } | string | null;
  title: string;
  description: string | null;
  tags: string[] | null;
  accentTags: string[] | null;
  technologies: string[] | null;
};

export type ProjectSummary = Pick<Project, "title" | "description"> & {
  slug: string;
  hero: ProjectPage["hero"];
};

export type ProjectsPage = PageVisibility &
  SearchSettings & {
    projects: ProjectSummary[];
  };

export type ArticleImage = SanityImageObject & {
  _type: "image";
  _key: string;
  alt?: string;
  dimensions: { width: number; height: number } | null;
};

export type ArticleVideo = {
  _type: "video";
  _key: string;
  title?: string;
  url: string | null;
  captionsUrl: string | null;
};

export type ProjectPage = Pick<
  Project,
  "title" | "description" | "tags" | "accentTags" | "technologies"
> &
  PageVisibility &
  SearchSettings & {
    descriptionBlocks: PortableTextBlock[] | null;
    hero: ImageWithAlt | null;
    body: (PortableTextBlock | ArticleImage | ArticleVideo)[] | null;
    nextProject: { title: string; slug: string | null } | null;
  };

export type Profile = {
  uptime: string | null;
  currentFocus: string | null;
  status: string | null;
  links: ProfileLink[] | null;
  featuredProjects: Project[] | null;
};

export type WhoamiSection = {
  _type: "whoamiSection";
  _id: string;
  slug: string | null;
  title: string;
  ariaLabel: string | null;
  name: string;
  role: string;
};

export type TagGroupsSection = {
  _type: "tagGroupsSection";
  _id: string;
  slug: string | null;
  title: string;
  ariaLabel: string | null;
  groups: SkillGroup[] | null;
};

export type HomePageSection = WhoamiSection | TagGroupsSection;

export type HomePage = PageVisibility & {
  title: string;
  navigation: NavigationItem[] | null;
  sections: HomePageSection[] | null;
  profile: Profile | null;
};

export type HomeSeo = {
  seo: Seo | null;
  hideFromSearch: boolean;
  siteName: string | null;
  personName: string | null;
  role: string | null;
  socialLinks: string[] | null;
};

export type SiteSettings = {
  name: string;
  title: string;
  description: string;
  shareImage: ImageWithAlt | null;
};

type UpdatedAtDocument = {
  _updatedAt: string;
};

export type SitemapData = PageVisibility & {
  homeHiddenFromSearch: boolean;
  homeCanonicalUrl: string | null;
  documents: UpdatedAtDocument[] | null;
  sections: UpdatedAtDocument[] | null;
  projects:
    | (UpdatedAtDocument & { slug: string; canonicalUrl: string | null })[]
    | null;
};
