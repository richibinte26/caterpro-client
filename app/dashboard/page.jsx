import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";

const homes = {
  ADMIN: "/dashboard/admin",
  MANAGER: "/dashboard/manager",
  CUSTOMER: "/dashboard/customer",
};

async function RoleRedirect() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  console.log("SESSION USER ROLE:", session?.user?.role);

  redirect(
    session
      ? (homes[session.user.role] ?? "/unauthorized")
      : "/login"
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="p-6" role="status">Opening your dashboard…</p>}>
      <RoleRedirect />
    </Suspense>
  );
}