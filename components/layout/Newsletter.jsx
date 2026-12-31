"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Newsletter() {
  function handleSubmit(event) {
    event.preventDefault();
    toast.info("Newsletter signup isn’t available yet");
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input type="email" required aria-label="Email for newsletter" placeholder="Your email" className="bg-card text-foreground" />
      <Button type="submit" variant="secondary">Subscribe</Button>
    </form>
  );
}