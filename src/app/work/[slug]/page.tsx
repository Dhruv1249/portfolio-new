import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProjects } from "@/sanity/lib/queries";
import { CaseStudyView } from "@/components/CaseStudyView";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

async function CaseStudyContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const projects = await getProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const nextProject = projects[(index + 1) % projects.length];

  return <CaseStudyView project={project} nextProject={nextProject} />;
}

export default function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg)]" />}>
      <CaseStudyContent params={params} />
    </Suspense>
  );
}
