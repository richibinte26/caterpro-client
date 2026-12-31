"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PackageCard from "@/components/shared/PackageCard";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";

export default function FeaturedPackages() {
  const [state, setState] = useState({});

  useEffect(() => {
    api("/packages?sort=featured")
      .then(({ data }) => setState({ items: data.slice(0, 6) }))
      .catch((e) => setState({ error: e.message }));
  }, []);

  return (
    <section className="space-y-6">
      <h2 className="text-3xl text-primary">Featured catering packages</h2>
      {state.error && <p role="alert" className="text-destructive">{state.error}</p>}
      {!state.items && !state.error && <div className="h-96 animate-pulse rounded-xl bg-muted" role="status" aria-label="Loading packages" />}
      {state.items?.length === 0 && <p>No packages are available yet.</p>}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {state.items?.map((pkg) => <PackageCard key={pkg._id} pkg={pkg} />)}
      </div>
      <Link href="/packages" className={buttonVariants({ variant: "outline" })}>All catering packages</Link>
    </section>
  );
}