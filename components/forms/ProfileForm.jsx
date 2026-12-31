"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import FormField from "./FormField";
import ImageField from "./ImageField";

const businessFields = [["Business name", "name"], ["Description", "description"], ["Business phone", "phone"], ["Address", "address"], ["Business image URL", "image"]];

export default function ProfileForm() {
  const { refetch } = authClient.useSession();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api("/users/me", { auth: true }).then(({ data }) => setUser(data)).catch((e) => setError(e.message));
  }, []);

  if (error) return <p role="alert" className="text-destructive">{error}</p>;
  if (!user) return <p role="status">Loading profile…</p>;

  async function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const body = { name: values.name, phone: values.phone, image: values.image };
    if (user.role === "MANAGER") {
      body.business = Object.fromEntries(businessFields.map(([, key]) => [key, values[`business.${key}`]]));
    }
    setSaving(true);
    try {
      const { data } = await api("/users/me", { auth: true, method: "PATCH", body });
      setUser(data);
      refetch?.();
      toast.success("Profile updated");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { currentPassword, newPassword } = Object.fromEntries(new FormData(form));
    try {
      const { error: failed } = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true });
      if (failed) throw new Error(failed.message);
      toast.success("Password changed");
      form.reset();
    } catch (e) {
      toast.error(e.message || "Could not change the password");
    }
  }

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-3xl font-semibold text-primary">Profile</h1>

      <form onSubmit={save} className="space-y-4 rounded-xl border bg-card p-4">
        {user.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="Your profile" className="size-20 rounded-full object-cover" />
        )}
        <p>{user.email}</p>
        <FormField label="Name" name="name" defaultValue={user.name} required minLength={2} maxLength={60} />
        <FormField label="Phone" name="phone" type="tel" defaultValue={user.phone} required />
        <ImageField label="Profile image URL" name="image" defaultValue={user.image ?? ""} />        {user.role === "MANAGER" && (
          <>
            <h2 className="text-xl">Business</h2>
            {businessFields.map(([label, key]) => (
              key === "image" ? (
                <ImageField key={key} label={label} name={`business.${key}`} defaultValue={user.business?.[key] ?? ""} />
              ) : (
                <FormField key={key} label={label} name={`business.${key}`} defaultValue={user.business?.[key] ?? ""} required={key === "name"} />
              )            ))}
          </>
        )}
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</Button>
      </form>

      <form onSubmit={changePassword} className="space-y-4 rounded-xl border bg-card p-4">
        <h2 className="text-xl">Change password</h2>
        <FormField label="Current password" name="currentPassword" type="password" autoComplete="current-password" required />
        <FormField label="New password" name="newPassword" type="password" autoComplete="new-password" required minLength={8} />
        <Button type="submit" variant="secondary">Change password</Button>
      </form>
    </div>
  );
}