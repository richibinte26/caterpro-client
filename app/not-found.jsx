import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-semibold text-primary">Page not found</h1>
      <p>This dish isn’t on our menu.</p>
      <Link href="/" className={buttonVariants()}>Back to home</Link>
    </main>
  );
}