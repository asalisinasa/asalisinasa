import Link from "next/link";
import { cache } from "react";

import { sanityFetch } from "@/sanity/lib/live";
import { projectsPath } from "@/sanity/project-path";
import { homePageQuery } from "@/sanity/queries";
import type { HomePage, HomePageSection } from "@/sanity/types";
import { ThemeToggle } from "@/ui/theme";
import { LayoutWindow } from "@/widgets-ui/layout-window";

import { SectionConnect } from "../_sections/section-connect/section-connect";
import { SectionTagGroups } from "../_sections/section-tag-groups/section-tag-groups";
import { SectionTerminalHero } from "../_sections/section-terminal-hero/section-terminal-hero";
// import { FocusSection } from "../_sections/focus/focus-section";
// import { StatusSection } from "../_sections/status/status-section";
// import { UptimeSection } from "../_sections/uptime/uptime-section";

import styles from "../navigation.module.css";
import { SiteWindow } from "./site-window";

export const getHomePage = cache(async () => {
  const { data } = await sanityFetch({
    query: homePageQuery,
    tags: ["siteSettings", "pageHome", "profile", "whoamiSection", "tagGroupsSection"]
  });
  return data as HomePage | null;
});

function renderHomeSection(section: HomePageSection) {
  switch (section._type) {
    case "whoamiSection":
      return (
        <SectionTerminalHero
          key={section._id}
          title={section.title}
          ariaLabel={section.ariaLabel ?? ""}
          name={section.name}
          role={section.role}
        />
      );
    case "tagGroupsSection":
      return section.groups?.length ? (
        <SectionTagGroups
          key={section._id}
          title={section.title}
          ariaLabel={section.ariaLabel ?? ""}
          groups={section.groups}
        />
      ) : null;
    default: {
      const _exhaustive: never = section;
      return _exhaustive;
    }
  }
}

export async function HomeWindow() {
  const page = await getHomePage();
  if (!page || page.homeHidden || (!page.sections?.length && !page.profile)) return null;

  const { profile, sections } = page;

  return (
    <SiteWindow
      header={
        <>
          {process.env.NODE_ENV !== "production" && !page.projectsHidden && (
            <Link className={styles.link} href={projectsPath}>
              Projects
            </Link>
          )}
          <ThemeToggle />
        </>
      }
    >
      {sections?.map(renderHomeSection)}

      {/* {profile?.uptime && <UptimeSection uptime={profile.uptime} />} */}
      {/* {profile?.currentFocus && <FocusSection currentFocus={profile.currentFocus} />} */}
      {/* {profile?.status && <StatusSection status={profile.status} />} */}
      {profile?.links?.length ? (
        <LayoutWindow.Footer>
          <SectionConnect links={profile.links} />
        </LayoutWindow.Footer>
      ) : null}
    </SiteWindow>
  );
}
