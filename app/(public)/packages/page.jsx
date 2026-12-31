import { Suspense } from "react";
import PackageList from "@/components/packages/PackageList";

export const metadata = { title: "Catering Services" };

export default function PackagesPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <h1 className="text-3xl font-semibold text-primary">Catering Services</h1>
      <Suspense fallback={<p role="status">Loading packages…</p>}>
        <PackageList />
      </Suspense>
    </main>
  );
}