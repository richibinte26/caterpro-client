import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function CancelPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold text-primary">Payment not completed</h1>
      <p>You can try again from your bookings.</p>
      <Link href="/dashboard/customer/bookings" className={buttonVariants()}>Back to my bookings</Link>
    </div>
  );
}