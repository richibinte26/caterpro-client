"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import AuthStatus from "./AuthStatus";
import Logo from "./Logo";

export default function AccountSummary({ title }) {
  const [message, setMessage] = useState("Loading your account…");

  useEffect(() => {
    api("/users/me", { auth: true })
      .then(({ data }) => setMessage(`Signed in as ${data.email}`))
      .catch((error) => {
        setMessage(error.message);
        toast.error(error.message);
      });
  }, []);

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <Logo />
      <h1 className="text-3xl font-semibold text-primary">{title}</h1>
      <p>{message}</p>
      <AuthStatus />
    </main>
  );
}