import PaymentsPanel from "@/components/booking/PaymentsPanel";

export default function Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-primary">Payments and revenue</h1>
      <PaymentsPanel role="MANAGER" />
    </div>
  );
}