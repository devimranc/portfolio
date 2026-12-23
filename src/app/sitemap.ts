import type { MetadataRoute } from "next";
import { SITE_URL } from "@/constants/site";
import { categories } from "@/data/portfolio";
import { getWorkProjects } from "@/data/zain-drive";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/work", "/about", "/services", "/contact"].map((path) => ({
    url: `${SITE_URL}${path || "/"}`,
    lastModified: now,
  }));
  const categoryPages = categories.map((category) => ({
    url: `${SITE_URL}/work?category=${category.id}`,
    lastModified: now,
  }));
  const projectPages = getWorkProjects().map((project) => ({
    url: `${SITE_URL}/work/${project.slug}`,
    lastModified: now,
  }));
  return [...pages, ...categoryPages, ...projectPages];
}
