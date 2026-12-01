export const SITE_NAME = "Vercel Daily";
export const SITE_DESCRIPTION =
  "Reporting on the web platform, frontend infrastructure and AI, for the people who build with them.";

export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const openGraphDefaults = {
  siteName: SITE_NAME,
  locale: "en_US",
} as const;
