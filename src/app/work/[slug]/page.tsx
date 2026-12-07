import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { PROJECTS } from "@/data/portfolio";
import { CaseStudyView } from "@/components/CaseStudyView";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

async function CaseStudyContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = PROJECTS.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();

  const project = PROJECTS[index];
  const nextProject = PROJECTS[(index + 1) % PROJECTS.length];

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
