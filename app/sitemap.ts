import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const routes = [
    { path: "/",          priority: 1.0,  changeFreq: "weekly"  },
    { path: "/streamers", priority: 0.9,  changeFreq: "weekly"  },
    { path: "/team",      priority: 0.8,  changeFreq: "monthly" },
    { path: "/partners",  priority: 0.7,  changeFreq: "monthly" },
    { path: "/sponsors",  priority: 0.7,  changeFreq: "monthly" },
    { path: "/schedule",  priority: 0.8,  changeFreq: "weekly"  },
    { path: "/about",     priority: 0.6,  changeFreq: "monthly" },
    { path: "/merch",     priority: 0.5,  changeFreq: "monthly" },
  ] as const;

  return routes.map(({ path, priority, changeFreq }) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: changeFreq,
    priority,
  }));
}
