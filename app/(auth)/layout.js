import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Logo from "@/components/shared/Logo";
import { auth } from "@/lib/auth";

const courses = ["Appetizers", "Main courses", "Desserts", "Beverages"];

async function GuestOnly({ children }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/dashboard");
  return children;
}

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-primary p-12 text-primary-foreground lg:flex">
        <Logo className="text-primary-foreground" />
        <div>
          <h2 className="text-4xl">Plan the menu before the guests arrive.</h2>
          <ul className="mt-8 max-w-xs">
            {courses.map((course) => (
              <li key={course} className="border-b border-dotted border-accent py-3 font-heading text-lg">
                {course}
              </li>
            ))}
          </ul>
        </div>
        <p>Catering for weddings, offices and family gatherings.</p>
      </aside>

      <main className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <Suspense fallback={<p className="text-muted-foreground" role="status">Loading…</p>}>
            <GuestOnly>{children}</GuestOnly>
          </Suspense>
        </div>
      </main>
    </div>
  );
}