"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import PackageForm from "@/components/forms/PackageForm";
import ConfirmButton from "@/components/shared/ConfirmButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function ManagerPackagesPage() {
  const [result, setResult] = useState(null);
  const [categories, setCategories] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState({ q: "", page: 1, version: 0 });
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    api("/categories").then(({ data }) => setCategories(data)).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    let ignore = false;
    api(`/packages/manage?q=${encodeURIComponent(query.q)}&page=${query.page}`, { auth: true })
      .then((response) => { if (!ignore) { setResult(response); setError(""); } })
      .catch((e) => { if (!ignore) setError(e.message); });
    return () => { ignore = true; };
  }, [query]);

  const reload = () => setQuery((c) => ({ ...c, version: c.version + 1 }));

  async function change(pkg, options, success) {
    try {
      await api(`/packages/${pkg._id}`, { auth: true, ...options });
      toast.success(success);
      setEditing(null);
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold text-primary">Packages</h1>
        <Button disabled={!categories} onClick={() => setEditing({})}>Add package</Button>
      </div>

      {editing && categories && (
        <PackageForm
          key={editing._id ?? "new"}
          pkg={editing._id ? editing : null}
          categories={categories}
          onSaved={() => { setEditing(null); reload(); }}
          onClose={() => setEditing(null)}
        />
      )}

      <form
        className="flex max-w-md gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const q = new FormData(event.currentTarget).get("q").trim();
          setQuery((c) => ({ ...c, q, page: 1 }));
        }}
      >
        <Input name="q" placeholder="Search by name" aria-label="Search packages" />
        <Button type="submit" variant="secondary">Search</Button>
      </form>

      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!result && !error && <p role="status">Loading packages…</p>}
      {result?.data.length === 0 && <p>No packages found.</p>}

      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {result?.data.map((pkg) => (
          <li key={pkg._id} className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={pkg.images[0]} alt="" className="aspect-video w-full object-cover" />
            <div className="flex flex-1 flex-col gap-2 p-4">
              <h2 className="text-xl">{pkg.name}</h2>
              <p>{pkg.categoryId?.name}</p>
              <p>৳{pkg.pricePerPerson} per person, minimum {pkg.minGuests} guests</p>
              <p className="text-muted-foreground">{pkg.isAvailable ? "Available" : "Unavailable"}{!pkg.isVisible && " · Hidden by admin"}</p>
              <details className="flex-1">
                <summary className="cursor-pointer">Menu ({pkg.menuItems.length})</summary>
                <ul className="mt-2 space-y-1">
                  {pkg.menuItems.map((item) => (
                    <li key={item._id}><strong>{item.name}</strong> ({item.foodCategory}): {item.description}</li>
                  ))}
                </ul>
              </details>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" disabled={!categories} onClick={() => { setEditing(pkg); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</Button>
                <Button variant="outline" onClick={() => change(pkg, { method: "PATCH", body: { isAvailable: !pkg.isAvailable } }, "Availability updated")}>
                  {pkg.isAvailable ? "Mark unavailable" : "Mark available"}
                </Button>
                <ConfirmButton label="Delete" title={`Delete ${pkg.name}?`} description="Booking history is kept." onConfirm={() => change(pkg, { method: "DELETE" }, "Package deleted")} />
              </div>
            </div>
          </li>
        ))}
      </ul>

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