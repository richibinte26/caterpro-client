"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import Logo from "@/components/shared/Logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import NotificationBell from "@/components/shared/NotificationBell";

const links = [["Home", "/"], ["Catering Services", "/packages"], ["About Us", "/about"], ["Contact", "/contact"]];

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const user = session?.user;
  const allLinks = user ? [...links, ["Dashboard", "/dashboard"]] : links;

  async function logout() {
    try {
      const { error } = await authClient.signOut();
      if (error) throw new Error(error.message);
      toast.success("Logged out");
      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Logout failed");
    }
  }

  const items = allLinks.map(([label, href]) => (
    <Link key={href} href={href} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 hover:bg-secondary">
      {label}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-30 border-b bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Logo />
        <nav aria-label="Main" className="hidden gap-1 lg:flex">{items}</nav>
        <div className="flex items-center gap-2">
          {isPending && <div className="size-8 animate-pulse rounded-full bg-muted" />}
          {!isPending && !user && (
            <>
              <Link href="/login" className={buttonVariants({ variant: "outline" })}>Login</Link>
              <Link href="/register" className={buttonVariants()}>Register</Link>
            </>
          )}
          {user && <NotificationBell />}
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger className="rounded-full focus-visible:ring-2 focus-visible:ring-ring" aria-label="Account menu">
                <Avatar>
                  <AvatarImage src={user.image || undefined} alt="" />
                  <AvatarFallback>{user.name?.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => router.push("/dashboard")}>Dashboard</DropdownMenuItem>
                <DropdownMenuItem onClick={logout}>Log out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && <nav aria-label="Mobile" className="flex flex-col border-t p-3 lg:hidden">{items}</nav>}
    </header>
  );
}