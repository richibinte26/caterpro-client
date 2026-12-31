import RoleGuard from "@/components/shared/RoleGuard";

export default function BookLayout({ children }) {
  return <RoleGuard role="CUSTOMER">{children}</RoleGuard>;
}