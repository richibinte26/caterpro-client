"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import BookingActions from "./BookingActions";
import StatusBadge from "./StatusBadge";
import PaymentsPanel from "./PaymentsPanel";
import AdminControls from "./AdminControls";
import ReviewForm from "./ReviewForm";

export default function BookingDetail({ role }) {
  const { id } = useParams();
  const [state, setState] = useState({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;
    api(`/bookings/${encodeURIComponent(id)}`, { auth: true })
      .then(({ data }) => { if (!ignore) setState({ id, booking: data }); })
      .catch((e) => { if (!ignore) setState({ id, error: e.message }); });
    return () => { ignore = true; };
  }, [id, version]);

  if (state.id !== id) return <p role="status">Loading booking…</p>;
  if (state.error) return <p role="alert" className="text-destructive">{state.error}</p>;

  const b = state.booking;
  const reload = () => setVersion((v) => v + 1);

  async function report(event) {
    event.preventDefault();
    const message = new FormData(event.currentTarget).get("message");
    try {
      await api(`/bookings/${b._id}/issue`, { auth: true, method: "POST", body: { message } });
      toast.success("Issue reported");
      reload();
    } catch (error) {
      toast.error(error.message);
    }
  }

  const rows = [
    ["Event", `${b.eventType}, ${new Date(b.eventDate).toLocaleDateString("en-GB", { timeZone: "UTC" })}`],
    ["Location", b.location],
    ["Guests", b.guestCount],
    ["Price per person", `৳${b.packageSnapshot.pricePerPerson}`],
    ["Total", `৳${b.totalAmount}`],
    ["Special instructions", b.specialRequirements || "None"],
    ["Customer", `${b.customerId?.name}, ${b.customerId?.phone ?? b.customerId?.email}`],
    ["Caterer", b.managerId?.business?.name ?? b.managerId?.name],
    ...(b.rejectionReason ? [["Reason", b.rejectionReason]] : []),
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-3xl font-semibold text-primary">Booking {b.bookingNumber}</h1>
      <StatusBadge booking={b} />
      <BookingActions booking={b} role={role} onChange={reload} />{role === "ADMIN" && <AdminControls booking={b} onChange={reload} />}

      <dl className="space-y-2 rounded-xl border bg-card p-4">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 sm:grid-cols-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="sm:col-span-2">{value}</dd>
          </div>
        ))}
      </dl>
      {b.status === "COMPLETED" && <PaymentsPanel role={role} bookingId={b._id} />}

      <section className="space-y-2">
        <h2 className="text-xl">{b.packageSnapshot.name}: included menu</h2>
        <ul className="space-y-1">
          {b.packageSnapshot.menuItems.map((item, i) => (
            <li key={i}><strong>{item.name}</strong> ({item.foodCategory}): {item.description}</li>
          ))}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl">Progress</h2>
        <ol className="space-y-1">
          {b.statusHistory.map((h, i) => (
            <li key={i}>{h.status.replace("_", " ")}: {new Date(h.at).toLocaleString()}</li>
          ))}
        </ol>
      </section>
      {role === "CUSTOMER" && b.status === "COMPLETED" && b.paymentStatus === "PAID" && <ReviewForm bookingId={b._id} />}
      {b.issue?.message && (
        <p className="rounded-xl bg-secondary p-4">
          Reported issue ({b.issue.isResolved ? "resolved" : "open"}): {b.issue.message}
        </p>
      )}
      {role === "CUSTOMER" && (!b.issue?.message || b.issue.isResolved) && (
        <form onSubmit={report} className="space-y-2">
          <Textarea name="message" aria-label="Describe an issue" placeholder="Report an issue with this booking" minLength={10} maxLength={500} required />
          <Button type="submit" variant="outline">Report issue</Button>
        </form>
      )}
    </div>
  );
}