import { Suspense } from "react";
import BookingDetail from "@/components/booking/BookingDetail";

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading booking…</p>}>
      <BookingDetail role="CUSTOMER" />
    </Suspense>
  );
}