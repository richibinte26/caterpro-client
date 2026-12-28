import DashboardShell from "@/components/dashboard/DashboardShell";
import RoleGuard from "@/components/shared/RoleGuard";

export default function AdminLayout({ children }) {
  return (
    <RoleGuard role="ADMIN">
      <DashboardShell role="ADMIN">{children}</DashboardShell>
    </RoleGuard>
  );
}