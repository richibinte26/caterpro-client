"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function HealthStatus() {
  const [message, setMessage] = useState("Checking server…");

  useEffect(() => {
    api("/health")
      .then(({ data }) => setMessage(`Server status: ${data.status}`))
      .catch((error) => setMessage(error.message));
  }, []);

  return <p className="text-muted-foreground" role="status">{message}</p>;
}