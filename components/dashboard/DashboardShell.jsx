"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import Logo from "@/components/shared/Logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import NotificationBell from "@/components/shared/NotificationBell";

const menus = {
  CUSTOMER: ["customer", [["Overview", ""], ["Explore packages", "/packages"], ["My bookings", "/bookings"], ["Payment history", "/payments"], ["Profile", "/profile"]]],
  MANAGER: ["manager", [["Overview", ""], ["Packages", "/packages"], ["Booking requests", "/bookings"], ["Events", "/events"], ["Payments", "/payments"], ["Profile", "/profile"]]],
  ADMIN: ["admin", [["Overview", ""], ["Managers", "/managers"], ["Customers", "/customers"], ["Packages", "/packages"], ["Categories", "/categories"], ["Bookings", "/bookings"], ["Transactions", "/transactions"]]],
};

export default function DashboardShell({ role, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [segment, items] = menus[role];
  const user = session?.user;

  async function logout() {
    try {
      const { error } = await authClient.signOut();
      if (error) throw new Error(error.message);
      toast.success("Logged out");
      router.replace("/login");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Logout failed");
    }
  }

  const links = items.map(([label, path]) => {
    const href = `/dashboard/${segment}${path}`;
    const active = path ? pathname.startsWith(href) : pathname === href;
    return (
      <Link
        key={href}
        href={href}
        onClick={() => setOpen(false)}
        aria-current={active ? "page" : undefined}
        className={`block rounded-lg px-3 py-2 ${active ? "bg-accent text-accent-foreground" : "hover:bg-white/10"}`}
      >
        {label}
      </Link>
    );
  });

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 bg-primary p-4 text-primary-foreground lg:block">
        <Logo className="text-primary-foreground" />
        <nav className="mt-8 space-y-1">{links}</nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between gap-3 border-b bg-card px-4 py-3">
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </Button>
          <div className="ml-auto flex min-w-0 items-center gap-3">
            <NotificationBell />
            <Avatar>
              <AvatarImage src={user?.image || undefined} alt="" />
              <AvatarFallback>{user?.name?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="truncate">{user?.name}</span>
            <Button variant="outline" onClick={logout}>Log out</Button>
          </div>
        </header>

        {open && <nav className="space-y-1 bg-primary p-4 text-primary-foreground lg:hidden">{links}</nav>}

        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}