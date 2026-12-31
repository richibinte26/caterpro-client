"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import StatusBadge from "@/components/booking/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

const select = "h-9 rounded-md border border-input bg-card px-3";
const statuses = ["PENDING", "CONFIRMED", "PREPARATION", "IN_PROGRESS", "COMPLETED", "REJECTED", "CANCELLED"];
const payments = ["UNPAID", "PENDING", "PAID", "FAILED", "REFUNDED"];

export default function AdminBookingsPage() {
  const [filters, setFilters] = useState("");
  const [page, setPage] = useState(1);
  const [managers, setManagers] = useState([]);
  const [state, setState] = useState({});
  const url = `/bookings/admin?${filters}${filters && "&"}page=${page}`;

  useEffect(() => {
    api("/bookings/managers", { auth: true }).then(({ data }) => setManagers(data)).catch((e) => setState({ error: e.message }));
  }, []);

  useEffect(() => {
    let ignore = false;
    api(url, { auth: true })
      .then((result) => { if (!ignore) setState({ url, result }); })
      .catch((e) => { if (!ignore) setState({ url, error: e.message }); });
    return () => { ignore = true; };
  }, [url]);

  const { result, error } = state.url === url ? state : {};

  function apply(event) {
    event.preventDefault();
    const entries = [...new FormData(event.currentTarget)].filter(([, v]) => v.trim());
    setFilters(new URLSearchParams(entries).toString());
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-primary">All bookings</h1>

      <form onSubmit={apply} onReset={() => { setFilters(""); setPage(1); }} className="flex flex-wrap gap-2">
        <Input name="q" className="w-48" placeholder="Customer name" aria-label="Customer name" />
        <select name="managerId" className={select} aria-label="Manager">
          <option value="">All managers</option>
          {managers.map((m) => <option key={m._id} value={m._id}>{m.business?.name ?? m.name}</option>)}
        </select>
        <Input name="date" type="date" className="w-40" aria-label="Event date" />
        <select name="status" className={select} aria-label="Booking status">
          <option value="">Any status</option>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select name="paymentStatus" className={select} aria-label="Payment status">
          <option value="">Any payment</option>
          {payments.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select name="issue" className={select} aria-label="Reported issue">
          <option value="">All</option>
          <option value="open">Open issues</option>
        </select>
        <Button type="submit">Apply</Button>
        <Button type="reset" variant="ghost">Clear</Button>
      </form>

      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!result && !error && <p role="status">Loading bookings…</p>}
      {result?.data.length === 0 && <p>No bookings match.</p>}

      {result?.data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-3xl text-left">
            <thead className="bg-muted">
              <tr>{["Booking", "Customer", "Caterer", "Event date", "Total", "Status", ""].map((h, i) => <th key={i} className="p-3">{h}</th>)}</tr>
            </thead>
            <tbody>
              {result.data.map((b) => (
                <tr key={b._id} className="border-t">
                  <td className="p-3">{b.bookingNumber}{b.issue?.isResolved === false && " (issue)"}</td>
                  <td className="p-3">{b.customerId?.name}</td>
                  <td className="p-3">{b.managerId?.business?.name ?? b.managerId?.name}</td>
                  <td className="p-3">{new Date(b.eventDate).toLocaleDateString("en-GB", { timeZone: "UTC" })}</td>
                  <td className="p-3">৳{b.totalAmount}</td>
                  <td className="p-3"><StatusBadge booking={b} /></td>
                  <td className="p-3"><Link href={`/dashboard/admin/bookings/${b._id}`} className={buttonVariants({ variant: "secondary" })}>View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {result?.meta.totalPages > 1 && (
        <div className="flex items-center gap-3">
          <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span>Page {page} of {result.meta.totalPages}</span>
          <Button variant="outline" disabled={page >= result.meta.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}