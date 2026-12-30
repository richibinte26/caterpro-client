import { Suspense } from "react";
import PaymentResult from "@/components/booking/PaymentResult";

export default function SuccessPage() {
  return (
    <Suspense fallback={<p role="status">Checking your payment…</p>}>
      <PaymentResult />
    </Suspense>
  );
}