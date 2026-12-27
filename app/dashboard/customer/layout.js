import RoleGuard from "@/components/shared/RoleGuard";

export default function CustomerLayout({ children }) {
  return <RoleGuard role="CUSTOMER">{children}</RoleGuard>;
}