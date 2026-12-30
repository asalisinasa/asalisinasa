import { siteUrl } from "./site-url";

export function getExternalLinkProps(href?: string) {
  if (!href) return;

  try {
    const url = new URL(href, siteUrl);
    if (
      (url.protocol === "http:" || url.protocol === "https:") &&
      url.origin !== siteUrl
    ) {
      return { target: "_blank", rel: "noopener noreferrer" };
    }
  } catch {
    return;
  }
}
