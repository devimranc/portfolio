import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ProjectGallery } from "@/components/work/ProjectGallery";
import { categoryLabel, isCategoryId } from "@/data/portfolio";
import { getWorkProject, getWorkProjects } from "@/data/zain-drive";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ asset?: string | string[] }>;
};

export function generateStaticParams() {
  return getWorkProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getWorkProject(slug);
  if (project) {
    return {
      title: project.title,
      description: project.summary,
    };
  }
  if (isCategoryId(slug)) return { title: categoryLabel(slug) };
  return { title: "Page not found" };
}

export default async function ProjectPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { asset: assetQuery } = await searchParams;
  const asset = Array.isArray(assetQuery) ? assetQuery[0] : assetQuery;
  const project = getWorkProject(slug);
  if (!project) {
    if (isCategoryId(slug)) redirect(`/work?category=${slug}`);
    notFound();
  }
  return (
    <main data-motion-root>
      <ProjectGallery project={project} asset={asset} />
    </main>
  );
}
