import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { COURSES, getCourse } from "@/content";
import { LearningWorkspace } from "@/components/course/LearningWorkspace";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return COURSES.map((c) => ({ slug: c.slug }));
}

type Params = { params: Promise<{ slug: string }> };
type Search = { searchParams: Promise<{ s?: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) return { title: "课程未找到" };
  return pageMetadata({
    title: `${course.title} · ${course.titleZh}`,
    description: course.description,
    path: `/courses/${course.slug}`,
    type: "article",
  });
}

async function CourseContent({ params, searchParams }: Params & Search) {
  const { slug } = await params;
  const { s } = await searchParams;
  const course = getCourse(slug);
  if (!course) notFound();
  return <LearningWorkspace key={course.slug} course={course} initialSectionId={s} />;
}

export default function CoursePage({ params, searchParams }: Params & Search) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-foreground-faint sm:px-6">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
            Course · 课程
          </span>
        </div>
      }
    >
      <CourseContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
