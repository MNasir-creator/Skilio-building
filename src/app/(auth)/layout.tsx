// Auth pages read the request (search params, session), so they render per request.
export const instant = false;

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12 sm:py-20">
      {children}
    </div>
  );
}
