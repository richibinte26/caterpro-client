import { Suspense } from "react";
import PackageDetails from "@/components/packages/PackageDetails";

export const metadata = { title: "Package details" };

export default function PackagePage() {
  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <Suspense fallback={<p role="status">Loading package…</p>}>
        <PackageDetails />
      </Suspense>
    </main>
  );
}