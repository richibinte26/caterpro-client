"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

const views = [["ALL", "All"], ["PAID", "Successful"], ["PENDING", "Pending"], ["FAILED", "Failed"], ["REFUNDED", "Refunded"], ["AWAITING", "Awaiting payment"]];
const money = (value) => `৳${value.toLocaleString("en-US")}`;
const caterer = (m) => m?.business?.name ?? m?.name;

export default function PaymentsPanel({ role, bookingId }) {
  const [view, setView] = useState("ALL");
  const [page, setPage] = useState(1);
  const [state, setState] = useState({});
  const [selected, setSelected] = useState(null);
  const awaiting = view === "AWAITING";

  const params = new URLSearchParams({ page });
  if (!awaiting && view !== "ALL") params.set("status", view);
  if (bookingId) params.set("bookingId", bookingId);
  const url = `/payments${awaiting ? "/awaiting" : ""}?${params}`;

  useEffect(() => {
    let ignore = false;
    api(url, { auth: true })
      .then((result) => { if (!ignore) setState({ url, result }); })
      .catch((e) => { if (!ignore) setState({ url, error: e.message }); });
    return () => { ignore = true; };
  }, [url]);

  const { result, error } = state.url === url ? state : {};
  const summary = result?.meta.paid && !bookingId ? result.meta : null;

  function choose(next) {
    setView(next);
    setPage(1);
    setSelected(null);
  }

  return (
    <div className="space-y-4">
      {!bookingId && (
        <div className="flex flex-wrap gap-2">
          {views.map(([key, label]) => (
            <Button key={key} variant={view === key ? "default" : "outline"} onClick={() => choose(key)}>{label}</Button>
          ))}
        </div>
      )}

      {summary && (
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            [role === "CUSTOMER" ? "Total paid" : "Revenue received", money(summary.paid.amount)],
            ["Successful transactions", summary.paid.count],
            [`Awaiting payment (${summary.awaiting.count})`, money(summary.awaiting.amount)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border bg-card p-4">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="text-2xl font-semibold text-primary">{value}</p>
            </div>
          ))}
        </div>
      )}

      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!result && !error && <p role="status">Loading payments…</p>}
      {result?.data.length === 0 && <p>No payment records here yet.</p>}

      {result?.data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-2xl text-left">
            <thead className="bg-muted">
              <tr>
                {["Booking", "Customer", "Caterer", "Amount", "Method", "Status", ""].map((h, i) => <th key={i} className="p-3">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {result.data.map((row) => {
                const isBooking = Boolean(row.bookingNumber);
                return (
                  <tr key={row._id} className="border-t">
                    <td className="p-3">{isBooking ? row.bookingNumber : row.bookingId?.bookingNumber}</td>
                    <td className="p-3">{row.customerId?.name}</td>
                    <td className="p-3">{caterer(row.managerId)}</td>
                    <td className="p-3">{money(isBooking ? row.totalAmount : row.amount)}</td>
                    <td className="p-3">{row.method ?? "—"}</td>
                    <td className="p-3">{isBooking ? "Awaiting Payment" : row.status}</td>
                    <td className="p-3">
                      {!isBooking && <Button variant="secondary" onClick={() => setSelected(row)}>View</Button>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <section className="space-y-1 rounded-xl border bg-card p-4">
          <h2 className="text-xl">Transaction {selected.transactionId}</h2>
          <p>Booking: {selected.bookingId?.bookingNumber}</p>
          <p>Customer: {selected.customerId?.name} ({selected.customerId?.email})</p>
          <p>Caterer: {caterer(selected.managerId)}</p>
          <p>Amount: {money(selected.amount)} by {selected.method}</p>
          <p>Status: {selected.status}</p>
          <p>Created: {new Date(selected.createdAt).toLocaleString()}</p>
          {selected.paidAt && <p>Paid: {new Date(selected.paidAt).toLocaleString()}</p>}
          <Button variant="ghost" onClick={() => setSelected(null)}>Close</Button>
        </section>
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