"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";

export default function PackageDetails() {
  const { id } = useParams();
  const [state, setState] = useState({});

  useEffect(() => {
    let ignore = false;
    api(`/packages/${encodeURIComponent(id)}`)
      .then(({ data }) => { if (!ignore) setState({ id, pkg: data }); })
      .catch((e) => { if (!ignore) setState({ id, error: e.message }); });
    return () => { ignore = true; };
  }, [id]);

  if (state.id !== id) return <div className="h-96 animate-pulse rounded-xl bg-muted" role="status" aria-label="Loading package" />;
  if (state.error) return <p role="alert" className="text-destructive">{state.error}</p>;

  const { pkg } = state;
  const business = pkg.managerId?.business;

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-2">
        {pkg.images.map((src, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={index} src={src} alt={`${pkg.name} photo ${index + 1}`} className="aspect-video w-full rounded-xl object-cover" />
        ))}
      </div>

      <section className="space-y-3">
        <p className="text-muted-foreground">{pkg.categoryId?.name}</p>
        <h1 className="text-3xl font-semibold text-primary">{pkg.name}</h1>
        <p>{pkg.description}</p>
        <p className="text-xl font-semibold">৳{pkg.pricePerPerson} per person, minimum {pkg.minGuests} guests</p>
        <Link href={`/packages/${pkg._id}/book`} className={buttonVariants()}>Book This Package</Link>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl">Included menu</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pkg.menuItems.map((item) => (
            <li key={item._id} className="overflow-hidden rounded-xl border bg-card">
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt={item.name} className="aspect-video w-full object-cover" />
              ) : (
                <div className="flex aspect-video items-center justify-center bg-muted text-muted-foreground">No photo</div>
              )}
              <div className="space-y-1 p-4">
                <p className="text-sm text-muted-foreground">{item.foodCategory}</p>
                <h3 className="text-lg">{item.name}</h3>
                <p>{item.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {pkg.additionalInfo && (
        <section className="space-y-2">
          <h2 className="text-2xl">Additional information</h2>
          <p className="whitespace-pre-line">{pkg.additionalInfo}</p>
        </section>
      )}

      <section className="space-y-1 rounded-xl border bg-card p-4">
        <h2 className="text-2xl">Your caterer</h2>
        <p className="font-semibold">{business?.name ?? pkg.managerId?.name}</p>
        {business?.description && <p>{business.description}</p>}
        {business?.address && <p>{business.address}</p>}
        {business?.phone && <p>{business.phone}</p>}
      </section>
    </div>
  );
}