
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import PackageCard from "@/components/shared/PackageCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

const selectClass = "h-9 rounded-md border border-input bg-card px-3";

export default function PackageList() {
  const router = useRouter();
  const query = useSearchParams().toString();
  const [categories, setCategories] = useState([]);
  const [state, setState] = useState({});
  const values = new URLSearchParams(query);

  useEffect(() => {
    api("/categories")
      .then(({ data }) => setCategories(data))
      .catch((e) => toast.error(e.message));
  }, []);

  useEffect(() => {
    let ignore = false;
    api(`/packages?${query}`)
      .then((result) => {
        if (!ignore) setState({ query, result });
      })
      .catch((e) => {
        if (!ignore) setState({ query, error: e.message });
      });
    return () => {
      ignore = true;
    };
  }, [query]);

  const loading = state.query !== query;
  const { result, error } = loading ? {} : state;

  function applyFilters(event) {
    event.preventDefault();
    const next = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (value.trim()) next.set(key, value.trim());
    }
    router.push(`?${next}`);
  }

  function goTo(page) {
    const next = new URLSearchParams(query);
    next.set("page", page);
    router.push(`?${next}`);
  }

  return (
    <div className="space-y-6">
      <form
        key={`${query}-${categories.length}`}
        onSubmit={applyFilters}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        <Input
          name="q"
          aria-label="Package name"
          placeholder="Package name"
          maxLength={60}
          defaultValue={values.get("q") ?? ""}
        />
        <select
          name="category"
          aria-label="Category"
          className={selectClass}
          defaultValue={values.get("category") ?? ""}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <Input
          name="minPrice"
          type="number"
          min="0"
          aria-label="Minimum price"
          placeholder="Min ৳"
          defaultValue={values.get("minPrice") ?? ""}
        />
        <Input
          name="maxPrice"
          type="number"
          min="0"
          aria-label="Maximum price"
          placeholder="Max ৳"
          defaultValue={values.get("maxPrice") ?? ""}
        />
        <select
          name="sort"
          aria-label="Sort by"
          className={selectClass}
          defaultValue={values.get("sort") ?? ""}
        >
          <option value="">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>

        <div className="flex gap-2 sm:col-span-2 lg:col-span-5">
          <Button type="submit">Apply</Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push("?")}
          >
            Clear filters
          </Button>
        </div>
      </form>

      {error && <p role="alert" className="text-destructive">{error}</p>}

      {loading && (
        <div
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
          role="status"
          aria-label="Loading packages"
        >
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-96 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      )}

      {result && (
        <>
          <p>{result.meta.total} packages available</p>
          {result.data.length === 0 && (
            <p>No packages match. Try clearing the filters.</p>
          )}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {result.data.map((pkg) => (
              <PackageCard key={pkg._id} pkg={pkg} />
            ))}
          </div>
          {result.meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <Button
                variant="outline"
                disabled={result.meta.page <= 1}
                onClick={() => goTo(result.meta.page - 1)}
              >
                Previous
              </Button>
              <span>
                Page {result.meta.page} of {result.meta.totalPages}
              </span>
              <Button
                variant="outline"
                disabled={result.meta.page >= result.meta.totalPages}
                onClick={() => goTo(result.meta.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
