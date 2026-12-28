import DashboardShell from "@/components/dashboard/DashboardShell";
import RoleGuard from "@/components/shared/RoleGuard";

export default function CustomerLayout({ children }) {
  return (
    <RoleGuard role="CUSTOMER">
      <DashboardShell role="CUSTOMER">{children}</DashboardShell>
    </RoleGuard>
  );
}