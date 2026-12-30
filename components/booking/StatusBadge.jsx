export default function StatusBadge({ booking }) {
  const payment =
    booking.status === "COMPLETED" && booking.paymentStatus !== "PAID" ? "Awaiting Payment" : booking.paymentStatus;

  return (
    <span className="inline-flex flex-wrap gap-1 text-sm">
      <span className="rounded-full bg-secondary px-2 py-0.5">{booking.status.replace("_", " ")}</span>
      <span className="rounded-full bg-muted px-2 py-0.5">{payment}</span>
    </span>
  );
}