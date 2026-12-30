import { sanityFetch } from "@/sanity/lib/live";
import { pageVisibilityQuery } from "@/sanity/queries";
import type { PageVisibility } from "@/sanity/types";

import { SiteHeader } from "./site-header";

import styles from "./site-layout.module.css";

export default async function SiteLayout({
  children
}: Readonly<{ children: React.ReactNode }>): Promise<React.JSX.Element> {
  const { data } = await sanityFetch({
    query: pageVisibilityQuery,
    tags: ["siteSettings", "pageHome"],
    perspective: "published",
    stega: false
  });
  const visibility = data as PageVisibility | null;

  return (
    <div className={styles.page} data-site-with-header="">
      <SiteHeader showHome={!visibility?.homeHidden} />
      {children}
    </div>
  );
}
