import { defineLive } from "next-sanity/live";

import { sanityClient } from "../client";

export const { sanityFetch, SanityLive } = defineLive({
  client: sanityClient,
  fetchOptions: { revalidate: 0 },
  serverToken: process.env.SANITY_API_READ_TOKEN,
  browserToken: process.env.SANITY_API_READ_TOKEN
});
