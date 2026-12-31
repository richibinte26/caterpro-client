"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function Categories() {
  const [state, setState] = useState({});

  useEffect(() => {
    api("/categories")
      .then(({ data }) => setState({ items: data }))
      .catch((e) => setState({ error: e.message }));
  }, []);

  return (
    <section className="space-y-6">
      <h2 className="text-3xl text-primary">Popular catering categories</h2>
      {state.error && <p role="alert" className="text-destructive">{state.error}</p>}
      {!state.items && !state.error && <p role="status">Loading categories…</p>}
      {state.items?.length === 0 && <p>Categories will appear here soon.</p>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {state.items?.map((c) => (
          <li key={c._id}>
            <Link href={`/packages?category=${c._id}`} className="block h-full overflow-hidden rounded-xl border bg-card transition-transform hover:-translate-y-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image} alt="" className="aspect-square w-full object-cover" />
              <h3 className="p-3 text-lg">{c.name}</h3>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}