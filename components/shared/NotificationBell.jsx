"use client";

import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";

export default function NotificationBell() {
  const router = useRouter();
  const [state, setState] = useState({ items: [], unread: 0 });
  const latest = useRef(null);

  useEffect(() => {
    let ignore = false;
    function load() {
      api("/notifications", { auth: true })
        .then(({ data, meta }) => {
          if (ignore) return;
          const newest = data[0];
          if (latest.current !== null && newest && newest._id !== latest.current) toast.info(newest.message);
          latest.current = newest?._id ?? "";
          setState({ items: data, unread: meta.unread });
        })
        .catch((e) => { if (!ignore) setState((s) => ({ ...s, error: e.message })); });
    }
    load();
    const timer = setInterval(load, 30000);
    return () => { ignore = true; clearInterval(timer); };
  }, []);

  function handleOpen(open) {
    if (!open || !state.unread) return;
    api("/notifications/read", { auth: true, method: "PATCH" })
      .then(() => setState((s) => ({ ...s, unread: 0 })))
      .catch((e) => toast.error(e.message));
  }

  return (
    <DropdownMenu onOpenChange={handleOpen}>
      <DropdownMenuTrigger className="relative rounded-md p-2" aria-label={`Notifications, ${state.unread} unread`}>
        <Bell className="size-5" />
        {state.unread > 0 && <span className="absolute -top-1 -right-1 rounded-full bg-accent px-1.5 text-xs text-accent-foreground">{state.unread}</span>}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-96 w-72 overflow-y-auto">
        {state.items.length === 0 && <p className="p-3 text-sm">{state.error ?? "No notifications yet."}</p>}
        {state.items.map((n) => (
          <DropdownMenuItem key={n._id} onClick={() => n.link && router.push(n.link)}>
            {n.message}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}