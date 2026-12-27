import RoleGuard from "@/components/shared/RoleGuard";

export default function AdminLayout({ children }) {
  return <RoleGuard role="ADMIN">{children}</RoleGuard>;
}