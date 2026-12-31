"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function Testimonials() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api("/reviews/latest").then(({ data }) => setItems(data)).catch((e) => console.error(e.message));
  }, []);

  if (!items.length) return null;

  return (
    <section className="space-y-6">
      <h2 className="text-3xl text-primary">What our customers say</h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {items.map((r) => (
          <li key={r._id} className="rounded-xl border bg-card p-4">
            <p className="text-accent" aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}</p>
            <p>{r.comment}</p>
            <p className="mt-2 font-semibold">{r.customerId?.name}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}