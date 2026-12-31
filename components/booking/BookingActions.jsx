
"use client";

import { useState } from "react";
import { toast } from "sonner";
import ConfirmButton from "@/components/shared/ConfirmButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import PayButton from "./PayButton";

const NEXT = {
  CONFIRMED: ["PREPARATION", "Start preparation"],
  PREPARATION: ["IN_PROGRESS", "Start service"],
  IN_PROGRESS: ["COMPLETED", "Mark completed"],
};

export default function BookingActions({ booking, role, onChange }) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  async function run(action, body, success) {
    try {
      await api(`/bookings/${booking._id}/${action}`, {
        auth: true,
        method: "PATCH",
        body,
      });
      toast.success(success);
      setRejecting(false);
      onChange();
    } catch (error) {
      toast.error(error.message);
    }
  }
  if (role === "ADMIN") return null;
  const pending = booking.status === "PENDING";
  const next = NEXT[booking.status];

  // Customer payment action
  if (
    role === "CUSTOMER" &&
    booking.status === "COMPLETED" &&
    booking.paymentStatus !== "PAID"
  ) {
    return <PayButton booking={booking} onChange={onChange} />;
  }

  // Customer cancellation action
  if (role === "CUSTOMER") {
    return pending ? (
      <ConfirmButton
        label="Cancel booking"
        title="Cancel this request?"
        description="This can’t be undone."
        onConfirm={() =>
          run("cancel", undefined, "Booking cancelled")
        }
      />
    ) : null;
  }

  // Manager actions
  return (
    <div className="flex flex-wrap items-center gap-2">
      {pending && (
        <>
          <ConfirmButton
            label="Accept"
            title="Accept this booking?"
            description="It becomes Confirmed."
            onConfirm={() =>
              run("accept", undefined, "Booking accepted")
            }
          />
          <Button
            variant="ghost"
            onClick={() => setRejecting(!rejecting)}
          >
            {rejecting ? "Close" : "Reject"}
          </Button>
        </>
      )}

      {pending && rejecting && (
        <>
          <Input
            className="w-56"
            aria-label="Rejection reason"
            placeholder="Reason (5+ characters)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <ConfirmButton
            label="Confirm rejection"
            title="Reject this booking?"
            description="The customer will see your reason."
            onConfirm={() =>
              run("reject", { reason }, "Booking rejected")
            }
          />
        </>
      )}

      {next && (
        <ConfirmButton
          label={next[1]}
          title={`${next[1]}?`}
          description="Stages can’t be reversed."
          onConfirm={() =>
            run("progress", { status: next[0] }, "Status updated")
          }
        />
      )}
    </div>
  );
}
