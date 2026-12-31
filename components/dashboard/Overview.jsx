"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import StatusBadge from "@/components/booking/StatusBadge";
import { api } from "@/lib/api";

function Chart({ title, data, dataKey }) {
  return (
    <section className="min-w-0 rounded-xl border bg-card p-4">
      <h2 className="mb-3 text-xl">{title}</h2>
      {data.length === 0 ? (
        <p>No data yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey={dataKey} fill="var(--primary)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}

export default function Overview({ title, role }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/dashboard", { auth: true }).then((r) => setData(r.data)).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-primary">{title}</h1>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!data && !error && <div className="h-64 animate-pulse rounded-xl bg-muted" role="status" aria-label="Loading statistics" />}

      {data && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {data.cards.map((c) => (
              <div key={c.label} className="rounded-xl border bg-card p-4">
                <p className="text-sm text-muted-foreground">{c.label}</p>
                <p className="text-2xl font-semibold text-primary">{c.money && "৳"}{c.value.toLocaleString("en-US")}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Chart title="Booking status" data={data.statuses} dataKey="count" />
            <Chart title={role === "CUSTOMER" ? "Monthly payments (৳)" : "Monthly revenue (৳)"} data={data.monthly} dataKey="amount" />
            <Chart title={role === "CUSTOMER" ? "Your most booked packages" : "Most popular packages"} data={data.popular} dataKey="count" />
            {data.perManager && <Chart title="Bookings per manager" data={data.perManager} dataKey="count" />}
          </div>

          <section className="space-y-2">
            <h2 className="text-xl">Recent bookings</h2>
            {data.recent.length === 0 && <p>No bookings yet.</p>}
            <ul className="divide-y rounded-xl border bg-card">
              {data.recent.map((b) => (
                <li key={b._id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                  <Link href={`/dashboard/${role.toLowerCase()}/bookings/${b._id}`} className="underline">
                    {b.bookingNumber}: {b.packageSnapshot.name}
                  </Link>
                  <span>৳{b.totalAmount}</span>
                  <StatusBadge booking={b} />
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}