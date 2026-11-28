import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://stylscore.app";
  return [
    { url: base, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${base}/leaderboard`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/premium`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/influencer`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/chat`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/calendar`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/face`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/personality`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/feed`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/messages`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/post`, lastModified: new Date(), changeFrequency: "daily", priority: 0.7 },
    { url: `${base}/compare`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/trends`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/diagnose`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/auth/login`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
  ];
}
