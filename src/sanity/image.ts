import { createImageUrlBuilder } from "@sanity/image-url";

import { sanityDataset, sanityProjectId } from "./env";

export const imageBuilder = createImageUrlBuilder({
  projectId: sanityProjectId,
  dataset: sanityDataset
});
