import { notFound, redirect } from "next/navigation";
import { getTutorial } from "@/server/tutorials";

/** A course's home is its first page. */
export default async function CourseHome({ params }: PageProps<"/courses/[course]">) {
  const { course } = await params;
  const tutorial = await getTutorial(course);
  const first = tutorial?.pages[0];
  if (!tutorial || !first) notFound();
  redirect(`/courses/${tutorial.slug}/${first.slug}`);
}
