"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import PackageForm from "@/components/forms/PackageForm";
import ConfirmButton from "@/components/shared/ConfirmButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function AdminPackagesPage() {
  const [query, setQuery] = useState({ q: "", category: "", page: 1, version: 0 });
  const [result, setResult] = useState(null);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/categories").then(({ data }) => setCategories(data)).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    let ignore = false;
    const params = new URLSearchParams({ page: query.page });
    if (query.q) params.set("q", query.q);
    if (query.category) params.set("category", query.category);
    api(`/packages/admin?${params}`, { auth: true })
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
      <h1 className="text-3xl font-semibold text-primary">All packages</h1>

      <form
        className="flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const { q, category } = Object.fromEntries(new FormData(event.currentTarget));
          setQuery((c) => ({ ...c, q: q.trim(), category, page: 1 }));
        }}
      >
        <Input name="q" className="w-56" placeholder="Search by name" aria-label="Search packages" />
        <select name="category" aria-label="Category" className="h-9 rounded-md border border-input bg-card px-3">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <Button type="submit" variant="secondary">Apply</Button>
      </form>

      {editing && (
        <PackageForm key={editing._id} pkg={editing} categories={categories} onSaved={() => { setEditing(null); reload(); }} onClose={() => setEditing(null)} />
      )}

      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!result && !error && <p role="status">Loading packages…</p>}
      {result?.data.length === 0 && <p>No packages found.</p>}

      <ul className="space-y-3">
        {result?.data.map((pkg) => (
          <li key={pkg._id} className="space-y-3 rounded-xl border bg-card p-4">
            <h2 className="text-xl">{pkg.name}</h2>
            <p>{pkg.managerId?.business?.name ?? pkg.managerId?.name} · {pkg.categoryId?.name} · ৳{pkg.pricePerPerson} per person</p>
            <p className="text-sm text-muted-foreground">
              {pkg.isVisible ? "Visible" : "Hidden"}{pkg.isFeatured && " · Featured"}{!pkg.isAvailable && " · Unavailable"}
            </p>
            <details>
              <summary className="cursor-pointer">Details and menu</summary>
              <p className="mt-2">{pkg.description}</p>
              <p>Minimum guests: {pkg.minGuests}</p>
              {pkg.additionalInfo && <p>{pkg.additionalInfo}</p>}
              <div className="mt-2 flex flex-wrap gap-2">
                {pkg.images.map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={src} alt="" className="h-24 w-32 rounded-lg object-cover" />
                ))}
              </div>
              <ul className="mt-2">
                {pkg.menuItems.map((item) => (
                  <li key={item._id}><strong>{item.name}</strong> ({item.foodCategory}): {item.description}</li>
                ))}
              </ul>
            </details>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => { setEditing(pkg); window.scrollTo({ top: 0 }); }}>Edit</Button>
              <Button variant="outline" onClick={() => change(pkg, { method: "PATCH", body: { isVisible: !pkg.isVisible } }, "Visibility updated")}>
                {pkg.isVisible ? "Hide" : "Show"}
              </Button>
              <Button variant="outline" onClick={() => change(pkg, { method: "PATCH", body: { isFeatured: !pkg.isFeatured } }, "Featured updated")}>
                {pkg.isFeatured ? "Unfeature" : "Feature"}
              </Button>
              <ConfirmButton label="Remove" title={`Remove ${pkg.name}?`} description="Booking history is kept." onConfirm={() => change(pkg, { method: "DELETE" }, "Package removed")} />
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