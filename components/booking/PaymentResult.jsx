"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";

export default function PaymentResult() {
  const sessionId = useSearchParams().get("session_id");
  const [state, setState] = useState({});

  useEffect(() => {
    if (!sessionId) return;
    api("/payments/verify", { auth: true, method: "POST", body: { sessionId } })
      .then(({ data }) => {
        setState({ data });
        if (data.status === "PAID") toast.success("Payment successful", { id: sessionId });
      })
      .catch((e) => setState({ error: e.message }));
  }, [sessionId]);

  const { data, error } = state;
  let message = "Checking your payment…";
  if (!sessionId) message = "No payment to check.";
  else if (error) message = `${error}. Refresh to check again.`;
  else if (data?.status === "PAID") message = `৳${data.amount} paid. Transaction ${data.transactionId}.`;
  else if (data?.status === "FAILED") message = "The payment session expired. You can try again.";
  else if (data) message = "Your payment isn’t confirmed yet. Refresh to check again.";

  return (
    <div className="space-y-4">
      <p role="status">{message}</p>
      <Link href="/dashboard/customer/bookings" className={buttonVariants()}>Back to my bookings</Link>
    </div>
  );
}