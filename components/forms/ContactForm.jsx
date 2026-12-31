"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import FormField from "./FormField";

export default function ContactForm() {
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    try {
      await api("/contact", { method: "POST", body: Object.fromEntries(new FormData(form)) });
      toast.success("Message sent");
      form.reset();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Name" name="name" required minLength={2} maxLength={60} />
      <FormField label="Email" name="email" type="email" required />
      <FormField label="Subject" name="subject" required minLength={3} maxLength={100} />
      <div className="space-y-2">
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" name="message" required minLength={10} maxLength={1000} />
      </div>
      <Button type="submit" disabled={sending}>{sending ? "Sending…" : "Send message"}</Button>
    </form>
  );
}