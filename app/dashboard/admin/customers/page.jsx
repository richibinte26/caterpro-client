"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmButton from "@/components/shared/ConfirmButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function CustomersPage() {
  const [query, setQuery] = useState({ q: "", page: 1, version: 0 });
  const [result, setResult] = useState(null);
  const [selected, setSelected] = useState(null);
  const [businessName, setBusinessName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    api(`/users/customers?q=${encodeURIComponent(query.q)}&page=${query.page}`, { auth: true })
      .then((response) => { if (!ignore) { setResult(response); setError(""); } })
      .catch((e) => { if (!ignore) setError(e.message); });
    return () => { ignore = true; };
  }, [query]);

  async function changeRole(role) {
    try {
      await api(`/users/${selected._id}/role`, { auth: true, method: "PATCH", body: { role, businessName } });
      toast.success("Role changed");
      setSelected(null);
      setQuery((c) => ({ ...c, version: c.version + 1 }));
    } catch (e) {
      toast.error(e.message);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-primary">Customers</h1>

      <form
        className="flex max-w-md gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const q = new FormData(event.currentTarget).get("q").trim();
          setQuery((c) => ({ ...c, q, page: 1 }));
        }}
      >
        <Input name="q" placeholder="Search name or email" aria-label="Search customers" />
        <Button type="submit" variant="secondary">Search</Button>
      </form>

      {selected && (
        <section className="max-w-lg space-y-2 rounded-xl border bg-card p-4">
          <h2 className="text-xl">{selected.name}</h2>
          <p>{selected.email}</p>
          <p>{selected.phone ?? "No phone"}</p>
          <p>Joined {new Date(selected.createdAt).toLocaleDateString()}</p>
          <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Business name (for Manager)" aria-label="Business name" />
          <div className="flex flex-wrap gap-2">
            <ConfirmButton label="Make Manager" title={`Make ${selected.name} a Manager?`} description="They will be signed out." onConfirm={() => changeRole("MANAGER")} />
            <ConfirmButton label="Make Admin" title={`Make ${selected.name} an Admin?`} description="This gives full control of the platform." onConfirm={() => changeRole("ADMIN")} />
            <Button variant="ghost" onClick={() => setSelected(null)}>Close</Button>
          </div>
        </section>
      )}

      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!result && !error && <p role="status">Loading customers…</p>}
      {result?.data.length === 0 && <p>No customers found.</p>}

      <ul className="divide-y rounded-xl border bg-card">
        {result?.data.map((c) => (
          <li key={c._id} className="flex flex-wrap items-center justify-between gap-2 p-3">
            <span>{c.name} · {c.email}</span>
            <Button variant="secondary" onClick={() => { setSelected(c); setBusinessName(""); }}>View</Button>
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