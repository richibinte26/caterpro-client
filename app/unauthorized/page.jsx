import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Unauthorized" };

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-3xl font-semibold text-primary">You can’t open this page</h1>
      <p>Your account doesn’t have access to it.</p>
      <Link href="/" className={buttonVariants()}>Back to home</Link>
    </main>
  );
}