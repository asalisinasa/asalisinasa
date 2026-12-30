import { sanityFetch } from "@/sanity/lib/live";
import { projectsPath } from "@/sanity/project-path";
import { homePageQuery, siteSettingsQuery } from "@/sanity/queries";
import type {
  HomePage,
  ProfileLink,
  SiteSettings,
  TagGroupsSection,
  WhoamiSection
} from "@/sanity/types";

import { siteUrl } from "../_lib/site-url";

function singleLine(value: string | null | undefined) {
  return value?.replace(/\s+/g, " ").trim() ?? "";
}

function markdownText(value: string | null | undefined) {
  return singleLine(value).replace(/[\\[\]]/g, "\\$&");
}

function publicLink(link: ProfileLink) {
  const href = singleLine(link.href);

  if (
    !href.startsWith("https://") &&
    !href.startsWith("http://") &&
    !href.startsWith("mailto:")
  ) {
    return null;
  }

  return `- [${markdownText(link.label)}](${href})`;
}

function buildLlmsTxt(settings: SiteSettings | null, page: HomePage | null) {
  const home = page?.homeHidden ? null : page;
  const sections = home?.sections ?? [];
  const whoami = sections.find(
    (section): section is WhoamiSection => section._type === "whoamiSection"
  );
  const tagGroups = sections.filter(
    (section): section is TagGroupsSection =>
      section._type === "tagGroupsSection"
  );
  const name = markdownText(settings?.name || whoami?.name || "asalisinasa");
  const role = markdownText(whoami?.role || "Frontend Engineer");
  const description =
    markdownText(settings?.description) ||
    `Professional portfolio of ${name}, ${role}.`;
  const skills = tagGroups.flatMap((section) =>
    (section.groups ?? [])
      .flatMap((group) => group.skills ?? [])
      .map(markdownText)
  );
  const links = (home?.profile?.links ?? []).flatMap((link) => {
    const markdownLink = publicLink(link);
    return markdownLink ? [markdownLink] : [];
  });
  const projects = (page?.profile?.featuredProjects ?? []).map((project) => {
    const summary = markdownText(project.description);
    const technologies = [
      ...(project.tags ?? []),
      ...(project.accentTags ?? [])
    ]
      .map(markdownText)
      .filter(Boolean);
    const technologySummary = technologies.length
      ? ` Technologies: ${technologies.join(", ")}.`
      : "";

    return `- **${markdownText(project.title)}**${summary ? ` — ${summary}.` : ""}${technologySummary}`;
  });

  const lines = [
    `# ${name}`,
    "",
    `> ${description}`,
    "",
    `${name} is a ${role}.`,
    home?.profile?.currentFocus
      ? `Current focus: ${markdownText(home.profile.currentFocus)}.`
      : "",
    home?.profile?.status
      ? `Availability: ${markdownText(home.profile.status)}.`
      : "",
    skills.length ? `Core expertise: ${skills.join(", ")}.` : ""
  ].filter(Boolean);

  if (projects.length) {
    lines.push("", "Selected work:", ...projects);
  }

  if (!page?.homeHidden) {
    lines.push(
      "",
      "## Primary resource",
      "",
      `- [Portfolio](${siteUrl}/): Official profile, expertise, selected work, and contact details.`
    );
  } else if (!page.projectsHidden) {
    lines.push(
      "",
      "## Primary resource",
      "",
      `- [Projects](${siteUrl}${projectsPath}): Product engineering projects.`
    );
  }

  if (links.length) {
    lines.push("", "## Contact and profiles", "", ...links);
  }

  return `${lines.join("\n")}\n`;
}

export async function GET() {
  const [{ data: settingsData }, { data: pageData }] = await Promise.all([
    sanityFetch({
      query: siteSettingsQuery,
      tags: ["siteSettings"],
      perspective: "published",
      stega: false
    }),
    sanityFetch({
      query: homePageQuery,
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
    })
  ]);

  return new Response(
    buildLlmsTxt(
      settingsData as SiteSettings | null,
      pageData as HomePage | null
    ),
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8"
      }
    }
  );
}
