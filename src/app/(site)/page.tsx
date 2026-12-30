import { notFound } from "next/navigation";

import { Container } from "@/ui/container";

import { getHomePage } from "./_components/home-window";

export default async function Home() {
  const page = await getHomePage();
  if (page?.homeHidden) notFound();

  if (!page?.sections?.length && !page?.profile) {
    return <Container aria-label="Profile content is not yet published" />;
  }

  return null;
}
