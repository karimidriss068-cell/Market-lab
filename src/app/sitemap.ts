import type { MetadataRoute } from "next";

const base =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

const ROUTES = [
  "/",
  "/market-overview",
  "/backtest",
  "/watchlist",
  "/portfolio",
  "/planner",
  "/planner/risk-profile",
  "/learn",
  "/learn/practice",
  "/learn/flashcards",
  "/settings",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((path) => ({ url: `${base}${path}`, changeFrequency: "weekly", priority: path === "/" ? 1 : 0.6 }));
}
