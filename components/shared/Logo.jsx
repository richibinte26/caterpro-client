import { CookingPot } from "lucide-react";
import Link from "next/link";

export default function Logo({ className = "text-primary" }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2 font-heading text-2xl font-semibold ${className}`}>
      <CookingPot aria-hidden="true" className="size-7" />
      CaterPro
    </Link>
  );
}