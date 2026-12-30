"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

export default function PayButton({ booking, onChange }) {
  const [pending, setPending] = useState(false);

  async function pay() {
    setPending(true);
    try {
      const { data } = await api("/payments/checkout", { auth: true, method: "POST", body: { bookingId: booking._id } });
      if (data.url) return window.location.assign(data.url);
      toast.success("Payment confirmed");
      onChange();
    } catch (error) {
      toast.error(error.message);
    }
    setPending(false);
  }

  return (
    <Button disabled={pending} onClick={pay}>
      {pending ? "Please wait…" : `Pay ৳${booking.totalAmount}`}
    </Button>
  );
}