import type { MetadataRoute } from "next";
import { getBlogPosts } from "@/lib/content";
import { getProperties } from "@/lib/properties";
import { PROPERTY_MENU_CATEGORIES } from "@/lib/property-categories";

export const dynamic = "force-dynamic";

const BASE_URL = "https://www.aadhipromotors.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [properties, blogPosts] = await Promise.all([
    getProperties(),
    getBlogPosts(true),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${BASE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/properties`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = PROPERTY_MENU_CATEGORIES.flatMap(
    (category) => [
      {
        url: `${BASE_URL}${category.href}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.85,
      },
      ...category.items
        .filter((sub) => sub.href !== "/properties")
        .map((sub) => ({
          url: `${BASE_URL}${sub.href}`,
          lastModified: now,
          changeFrequency: "weekly" as const,
          priority: 0.8,
        })),
    ]
  );

  const propertyRoutes: MetadataRoute.Sitemap = properties.map((prop) => ({
    url: `${BASE_URL}/properties/${prop.slug || prop.id}`,
    lastModified: new Date(prop.updatedAt),
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...categoryRoutes, ...propertyRoutes, ...blogRoutes];
}
