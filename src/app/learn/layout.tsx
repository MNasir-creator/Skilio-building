// Catalogue pages show the visitor's own progress, so they render per request.
export const instant = false;

export default function LearnLayout({ children }: LayoutProps<"/learn">) {
  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">{children}</div>
  );
}
