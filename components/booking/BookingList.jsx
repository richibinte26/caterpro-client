"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import BookingActions from "./BookingActions";
import StatusBadge from "./StatusBadge";

export default function BookingList({ role, title, views }) {
  const [query, setQuery] = useState({ view: views[0][0], page: 1, version: 0 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    api(`/bookings?view=${query.view}&page=${query.page}`, { auth: true })
      .then((response) => { if (!ignore) { setResult(response); setError(""); } })
      .catch((e) => { if (!ignore) setError(e.message); });
    return () => { ignore = true; };
  }, [query]);

  const reload = () => setQuery((c) => ({ ...c, version: c.version + 1 }));
  const base = `/dashboard/${role.toLowerCase()}/bookings`;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-primary">{title}</h1>
      <div className="flex flex-wrap gap-2">
        {views.map(([view, label]) => (
          <Button key={view} variant={query.view === view ? "default" : "outline"} onClick={() => { setResult(null); setQuery((c) => ({ ...c, view, page: 1 })); }}>
            {label}
          </Button>
        ))}
      </div>

      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!result && !error && <p role="status">Loading bookings…</p>}
      {result?.data.length === 0 && <p>No bookings here yet.</p>}

      {result?.data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-3xl text-left">
            <thead className="bg-muted">
              <tr>
                {[role === "MANAGER" ? "Customer" : "Booking", "Package", "Event", "Guests", "Total", "Status", "Actions"].map((h) => (
                  <th key={h} className="p-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.data.map((b) => (
                <tr key={b._id} className="border-t align-top">
                  <td className="p-3">{role === "MANAGER" ? b.customerId?.name : b.bookingNumber}</td>
                  <td className="p-3">{b.packageSnapshot.name}</td>
                  <td className="p-3">
                    {b.eventType}<br />
                    {new Date(b.eventDate).toLocaleDateString("en-GB", { timeZone: "UTC" })}<br />
                    {b.location}
                  </td>
                  <td className="p-3">{b.guestCount}</td>
                  <td className="p-3">৳{b.totalAmount}</td>
                  <td className="p-3"><StatusBadge booking={b} /></td>
                  <td className="space-y-2 p-3">
                    <Link href={`${base}/${b._id}`} className={buttonVariants({ variant: "secondary" })}>View</Link>
                    <BookingActions booking={b} role={role} onChange={reload} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {result?.meta.totalPages > 1 && (
        <div className="flex items-center gap-3">
          <Button variant="outline" disabled={query.page <= 1} onClick={() => setQuery((c) => ({ ...c, page: c.page - 1 }))}>Previous</Button>
          <span>Page {result.meta.page} of {result.meta.totalPages}</span>
          <Button variant="outline" disabled={query.page >= result.meta.totalPages} onClick={() => setQuery((c) => ({ ...c, page: c.page + 1 }))}>Next</Button>
        </div>
      )}
    </div>
  );
}