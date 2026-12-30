import type { Metadata, ResolvedMetadata } from "next";

import { imageBuilder } from "@/sanity/image";
import type { ImageWithAlt, Seo } from "@/sanity/types";

const shareImageSize = { width: 1200, height: 630 };

export function getShareImages(image: ImageWithAlt | null | undefined) {
  if (!image?.asset) return;

  return [
    {
      url: imageBuilder
        .image({ ...image, asset: image.asset })
        .size(shareImageSize.width, shareImageSize.height)
        .url(),
      ...shareImageSize,
      alt: image.alt ?? ""
    }
  ];
}

function text(value: string | null | undefined) {
  return value?.replace(/\s+/g, " ").trim() || undefined;
}

type PageMetadata = {
  path: string;
  type: "website" | "article";
  title: string;
  description: string | null | undefined;
  image?: ImageWithAlt | null;
  seo: Seo | null | undefined;
  showInSearch: boolean;
  inherited: ResolvedMetadata;
};

export function buildPageMetadata({
  path,
  type,
  title: defaultTitle,
  description: defaultDescription,
  image,
  seo,
  showInSearch,
  inherited
}: PageMetadata): Metadata {
  const title = text(seo?.title) ?? defaultTitle;
  const description = text(seo?.description) ?? text(defaultDescription);
  const socialTitle = text(seo?.socialTitle) ?? title;
  const socialDescription = text(seo?.socialDescription) ?? description;
  const images = getShareImages(seo?.shareImage) ?? getShareImages(image);

  return {
    title,
    description,
    robots: {
      index: showInSearch ? undefined : false,
      follow: seo?.noFollow ? false : undefined
    },
    alternates: { canonical: seo?.canonicalUrl || path },
    openGraph: {
      type,
      url: path,
      siteName: inherited.openGraph?.siteName,
      title: socialTitle,
      description: socialDescription,
      images: images ?? inherited.openGraph?.images
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
      images: images ?? inherited.twitter?.images
    }
  };
}
