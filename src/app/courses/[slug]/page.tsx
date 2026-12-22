import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { COURSES, getCourse } from "@/content";
import { LearningWorkspace } from "@/components/course/LearningWorkspace";

export function generateStaticParams() {
  return COURSES.map((c) => ({ slug: c.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) return { title: "课程未找到" };
  return {
    title: `${course.title} · ${course.titleZh}`,
    description: course.description,
  };
}

async function CourseContent({ params }: Params) {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();
  return <LearningWorkspace key={course.slug} course={course} />;
}

export default function CoursePage({ params }: Params) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-foreground-faint sm:px-6">
          正在加载课程…
        </div>
      }
    >
      <CourseContent params={params} />
    </Suspense>
  );
}
