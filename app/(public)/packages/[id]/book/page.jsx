import { Suspense } from "react";
import BookingForm from "@/components/forms/BookingForm";

export const metadata = { title: "Book a package" };

export default function BookPage() {
  return (
    <main className="mx-auto max-w-xl p-4 sm:p-6">
      <Suspense fallback={<p role="status">Loading booking form…</p>}>
        <BookingForm />
      </Suspense>
    </main>
  );
}