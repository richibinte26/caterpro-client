"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import FormField from "@/components/forms/FormField";
import ConfirmButton from "@/components/shared/ConfirmButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

const fields = [
  ["Full name", "name", "text"],
  ["Business name", "businessName", "text"],
  ["Email", "email", "email"],
  ["Temporary password", "password", "password"],
  ["Phone", "phone", "tel"],
];

export default function ManagersPage() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState({ q: "", page: 1, version: 0 });
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let ignore = false;
    api(`/managers?q=${encodeURIComponent(query.q)}&page=${query.page}`, { auth: true })
      .then((response) => { if (!ignore) { setResult(response); setError(""); } })
      .catch((e) => { if (!ignore) setError(e.message); });
    return () => { ignore = true; };
  }, [query]);

  const reload = () => setQuery((current) => ({ ...current, version: current.version + 1 }));

  async function addManager(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    try {
      const response = await fetch("/api/admin/managers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.message);
      toast.success("Manager added");
      setAdding(false);
      reload();
    } catch (e) {
      toast.error(e.message || "Could not add the manager");
    } finally {
      setSaving(false);
    }
  }

  async function setStatus(manager) {
    try {
      await api(`/managers/${manager._id}/status`, { auth: true, method: "PATCH", body: { isActive: !manager.isActive } });
      toast.success(manager.isActive ? "Manager deactivated" : "Manager activated");
      setSelected(null);
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold text-primary">Managers</h1>
        <Button onClick={() => setAdding(!adding)}>{adding ? "Close" : "Add manager"}</Button>
      </div>

      {adding && (
        <form onSubmit={addManager} className="max-w-lg space-y-4 rounded-xl border bg-card p-4">
          {fields.map(([label, name, type]) => (
            <FormField key={name} label={label} name={name} type={type} required autoComplete="off" />
          ))}
          <Button type="submit" disabled={saving}>{saving ? "Adding…" : "Add manager"}</Button>
        </form>
      )}

      <form
        className="flex max-w-md gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const q = new FormData(event.currentTarget).get("q").trim();
          setQuery((current) => ({ ...current, q, page: 1 }));
        }}
      >
        <Input name="q" placeholder="Search name or email" aria-label="Search managers" />
        <Button type="submit" variant="secondary">Search</Button>
      </form>

      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!result && !error && <p role="status">Loading managers…</p>}
      {result?.data.length === 0 && <p>No managers found.</p>}

      {result?.data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-xl text-left">
            <thead className="bg-muted">
              <tr>{["Name", "Business", "Status", "Actions"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
            </thead>
            <tbody>
              {result.data.map((m) => (
                <tr key={m._id} className="border-t">
                  <td className="p-3">{m.name}</td>
                  <td className="p-3">{m.business?.name ?? "—"}</td>
                  <td className="p-3">{m.isActive ? "Active" : "Inactive"}</td>
                  <td className="flex gap-2 p-3">
                    <Button variant="secondary" onClick={() => setSelected(m)}>View</Button>
                    <ConfirmButton
                      label={m.isActive ? "Deactivate" : "Activate"}
                      title={`${m.isActive ? "Deactivate" : "Activate"} ${m.name}?`}
                      description={m.isActive ? "They will be signed out and blocked." : "They will be able to log in again."}
                      onConfirm={() => setStatus(m)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <section className="max-w-lg space-y-1 rounded-xl border bg-card p-4">
          <h2 className="text-xl">{selected.name}</h2>
          <p>{selected.email}</p>
          <p>{selected.phone}</p>
          <p>{selected.business?.name}</p>
          <p>Joined {new Date(selected.createdAt).toLocaleDateString()}</p>
          <Button variant="ghost" onClick={() => setSelected(null)}>Close</Button>
        </section>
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