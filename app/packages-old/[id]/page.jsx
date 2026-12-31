import { Suspense } from "react";
import PackageDetails from "@/components/packages/PackageDetails";
import Logo from "@/components/shared/Logo";

export const metadata = { title: "Package details" };

export default function PackagePage() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <Logo />
      <Suspense fallback={<p role="status">Loading package…</p>}>
        <PackageDetails />
      </Suspense>
    </main>
  );
}