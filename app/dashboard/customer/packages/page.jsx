import { Suspense } from "react";
import PackageList from "@/components/packages/PackageList";

export default function Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-primary">Explore packages</h1>
      <Suspense fallback={<p role="status">Loading packages…</p>}>
        <PackageList />
      </Suspense>
    </div>
  );
}