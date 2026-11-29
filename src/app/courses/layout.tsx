// Course pages show the visitor's own progress, so they render per request.
export const instant = false;

export default function CoursesLayout({ children }: LayoutProps<"/courses">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
