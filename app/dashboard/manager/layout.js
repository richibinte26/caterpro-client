import RoleGuard from "@/components/shared/RoleGuard";

export default function ManagerLayout({ children }) {
  return <RoleGuard role="MANAGER">{children}</RoleGuard>;
}