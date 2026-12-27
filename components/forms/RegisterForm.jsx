"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { validateRegistration } from "@/lib/validation";
import FormField from "./FormField";

export default function RegisterForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState({});

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const found = validateRegistration(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setPending(true);
    try {
      const { error } = await authClient.signUp.email({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        phone: values.phone.trim(),
        image: values.image.trim() || undefined,
      });
      if (error) throw new Error(error.message);
      toast.success("Account created");
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Registration failed");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormField label="Full name" name="name" autoComplete="name" error={errors.name} />
      <FormField label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      <FormField label="Password" name="password" type="password" autoComplete="new-password" error={errors.password} />
      <FormField label="Phone" name="phone" type="tel" autoComplete="tel" error={errors.phone} />
      <FormField label="Profile image URL (optional)" name="image" type="url" error={errors.image} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}