import { Suspense } from "react";
import BookingForm from "@/components/forms/BookingForm";
import Logo from "@/components/shared/Logo";

export const metadata = { title: "Book a package" };

export default function BookPage() {
  return (
    <main className="mx-auto max-w-xl space-y-6 p-4 sm:p-6">
      <Logo />
      <Suspense fallback={<p role="status">Loading booking form…</p>}>
        <BookingForm />
      </Suspense>
    </main>
  );
}