"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export default function GoogleButton() {
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
        errorCallbackURL: "/login",
      });
      if (error) throw new Error(error.message);
    } catch (error) {
      toast.error(error.message || "Google sign-in failed");
      setPending(false);
    }
  }

  return (
    <Button type="button" variant="outline" className="w-full" disabled={pending} onClick={handleClick}>
      {pending ? "Opening Google…" : "Continue with Google"}
    </Button>
  );
}