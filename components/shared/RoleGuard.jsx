import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";

async function Check({ role, children }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.isActive === false || session.user.role !== role) redirect("/unauthorized");
  return children;
}

export default function RoleGuard({ role, children }) {
  return (
    <Suspense fallback={<p className="p-6 text-muted-foreground" role="status">Loading…</p>}>
      <Check role={role}>{children}</Check>
    </Suspense>
  );
}