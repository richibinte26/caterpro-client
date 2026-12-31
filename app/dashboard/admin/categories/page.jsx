"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import FormField from "@/components/forms/FormField";
import ConfirmButton from "@/components/shared/ConfirmButton";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import ImageField from "@/components/forms/ImageField";

export default function CategoriesPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    api("/categories/manage", { auth: true })
      .then(({ data }) => { setItems(data); setError(""); })
      .catch((e) => setError(e.message));
  }, [version]);

  async function run(path, options, success) {
    try {
      await api(path, { auth: true, ...options });
      toast.success(success);
      setVersion((v) => v + 1);
      return true;
    } catch (e) {
      toast.error(e.message);
      return false;
    }
  }

  async function save(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    const isNew = !editing._id;
    setSaving(true);
    const ok = await run(
      isNew ? "/categories" : `/categories/${editing._id}`,
      { method: isNew ? "POST" : "PATCH", body },
      "Category saved",
    );
    setSaving(false);
    if (ok) setEditing(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold text-primary">Categories</h1>
        <Button onClick={() => setEditing({})}>Add category</Button>
      </div>

      {editing && (
        <form key={editing._id ?? "new"} onSubmit={save} className="max-w-lg space-y-4 rounded-xl border bg-card p-4">
          <FormField label="Name" name="name" defaultValue={editing.name} required minLength={2} maxLength={60} />
          <FormField label="Description" name="description" defaultValue={editing.description} required minLength={10} maxLength={300} />
          <ImageField label="Image URL" name="image" defaultValue={editing.image} required />          <div className="flex gap-3">
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Close</Button>
          </div>
        </form>
      )}

      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!items && !error && <p role="status">Loading categories…</p>}
      {items?.length === 0 && <p>No categories yet. Add your first one.</p>}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items?.map((item) => (
          <li key={item._id} className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.image} alt="" className="aspect-video w-full object-cover" />
            <div className="flex flex-1 flex-col gap-2 p-4">
              <h2 className="text-xl">{item.name}{!item.isActive && " (inactive)"}</h2>
              <p className="flex-1 text-muted-foreground">{item.description}</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => setEditing(item)}>Edit</Button>
                {!item.isActive && (
                  <Button variant="outline" onClick={() => run(`/categories/${item._id}`, { method: "PATCH", body: { isActive: true } }, "Category activated")}>
                    Activate
                  </Button>
                )}
                <ConfirmButton
                  label="Delete"
                  title={`Delete ${item.name}?`}
                  description="A category used by packages is deactivated instead."
                  onConfirm={() => run(`/categories/${item._id}`, { method: "DELETE" }, "Category removed")}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}