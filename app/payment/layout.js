import RoleGuard from "@/components/shared/RoleGuard";

export default function PaymentLayout({ children }) {
  return (
    <RoleGuard role="CUSTOMER">
      <main className="mx-auto max-w-lg p-6">{children}</main>
    </RoleGuard>
  );
}