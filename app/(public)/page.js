import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-16">
      <h1 className="text-4xl font-semibold text-primary">Great food for every occasion.</h1>
      <Link href="/packages" className={buttonVariants()}>Explore Catering Services</Link>
    </main>
  );
}