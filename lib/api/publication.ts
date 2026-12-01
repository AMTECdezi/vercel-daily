import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { getData } from "./client";

const publicationSchema = z.object({
  publicationName: z.string(),
  language: z.string(),
  seo: z.object({
    defaultTitle: z.string(),
    titleTemplate: z.string(),
    defaultDescription: z.string(),
  }),
});

export type Publication = z.infer<typeof publicationSchema>;

export async function getPublication(): Promise<Publication> {
  "use cache";
  cacheLife("days");
  cacheTag("publication");
  return getData("/publication/config", publicationSchema);
}
