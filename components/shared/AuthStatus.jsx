"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export default function AuthStatus() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [leaving, setLeaving] = useState(false);

  async function handleLogout() {
    setLeaving(true);
    try {
      const { error } = await authClient.signOut();
      if (error) throw new Error(error.message);
      toast.success("Logged out");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Logout failed");
    } finally {
      setLeaving(false);
    }
  }

  if (isPending) return <p className="text-muted-foreground">Checking session…</p>;

  if (!session) {
    return (
      <div className="flex gap-3">
        <Link href="/login" className={buttonVariants()}>Log in</Link>
        <Link href="/register" className={buttonVariants({ variant: "secondary" })}>Register</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p>{session.user.name} ({session.user.role})</p>
      <Button variant="outline" disabled={leaving} onClick={handleLogout}>
        {leaving ? "Logging out…" : "Log out"}
      </Button>
    </div>
  );
}