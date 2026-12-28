import DashboardShell from "@/components/dashboard/DashboardShell";
import RoleGuard from "@/components/shared/RoleGuard";

export default function ManagerLayout({ children }) {
  return (
    <RoleGuard role="MANAGER">
      <DashboardShell role="MANAGER">{children}</DashboardShell>
    </RoleGuard>
  );
}