import Link from "next/link";

import { getExternalLinkProps } from "@/app/_lib/external-link";
import { projectsPath } from "@/sanity/project-path";
import type { NavigationItem } from "@/sanity/types";

import styles from "../navigation.module.css";

function isProjectsIndex(href: string): boolean {
  return `${href.split(/[?#]/)[0].replace(/\/$/, "")}/` === projectsPath;
}

export function WindowNavigation({
  items,
  showProjects
}: {
  items: NavigationItem[] | null;
  showProjects: boolean;
}) {
  const links = (items ?? []).flatMap(({ _key, _type, label, href }) =>
    label && href && (showProjects || !isProjectsIndex(href))
      ? [{ _key, _type, label, href }]
      : []
  );
  if (!links.length) return null;

  return (
    <nav className={styles.navigation} aria-label="Main">
      <ul className={styles.list}>
        {links.map(({ _key, _type, label, href }) => (
          <li key={_key}>
            {_type === "navigationPage" ? (
              <Link className={styles.link} href={href}>
                {label}
              </Link>
            ) : (
              <a
                className={styles.link}
                href={href}
                {...(_type === "navigationUrl" && getExternalLinkProps(href))}
              >
                {label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
