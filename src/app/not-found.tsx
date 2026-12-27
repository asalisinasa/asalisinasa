import { sanityFetch } from "@/sanity/lib/live";
import { projectsPath } from "@/sanity/project-path";
import { pageVisibilityQuery } from "@/sanity/queries";
import type { PageVisibility } from "@/sanity/types";

import { SystemStatus, SystemStatusLink } from "./_components/system-status";

export default async function NotFound() {
  const { data } = await sanityFetch({
    query: pageVisibilityQuery,
    tags: ["siteSettings", "pageHome"],
    perspective: "published",
    stega: false
  }).catch(() => ({ data: null }));
  const visibility = data as PageVisibility | null;

  return (
    <SystemStatus
      code={404}
      message="page not found"
      detail="No route matches this URL"
    >
      {visibility && !visibility.homeHidden && (
        <SystemStatusLink href="/">cd ~/</SystemStatusLink>
      )}
      {visibility?.homeHidden && !visibility.projectsHidden && (
        <SystemStatusLink href={projectsPath}>cd ~/projects/</SystemStatusLink>
      )}
    </SystemStatus>
  );
}
