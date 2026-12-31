"use client";

import { useState } from "react";
import { toast } from "sonner";
import ConfirmButton from "@/components/shared/ConfirmButton";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function AdminControls({ booking, onChange }) {
  const [text, setText] = useState("");
  const openIssue = booking.issue?.isResolved === false;
  const cancellable = ["PENDING", "CONFIRMED", "PREPARATION", "IN_PROGRESS"].includes(booking.status);

  async function run(path, body, success) {
    try {
      await api(`/bookings/${booking._id}/${path}`, { auth: true, method: "PATCH", body });
      toast.success(success);
      setText("");
      onChange();
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <div className="space-y-2">
      {booking.issue?.adminNote && <p>Admin note: {booking.issue.adminNote}</p>}
      {(openIssue || cancellable) && (
        <div className="flex flex-wrap gap-2">
          <Input className="w-64" value={text} onChange={(e) => setText(e.target.value)} maxLength={300} aria-label="Reason or note" placeholder="Reason or note (5+ characters)" />
          {openIssue && <ConfirmButton label="Resolve issue" title="Resolve this issue?" description="The customer will see your note." onConfirm={() => run("issue", { note: text }, "Issue resolved")} />}
          {cancellable && <ConfirmButton label="Cancel booking" title="Cancel as inappropriate or fraudulent?" description="This can’t be undone." onConfirm={() => run("admin-cancel", { reason: text }, "Booking cancelled")} />}
        </div>
      )}
    </div>
  );
}