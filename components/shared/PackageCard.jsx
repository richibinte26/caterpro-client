import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function PackageCard({ pkg }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pkg.images[0]} alt={pkg.name} className="aspect-video w-full object-cover" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-sm text-muted-foreground">{pkg.categoryId?.name}</p>
        <h2 className="line-clamp-2 text-xl">{pkg.name}</h2>
        <p className="line-clamp-2 flex-1">{pkg.description}</p>
        <p className="font-semibold text-primary">৳{pkg.pricePerPerson} per person</p>
        <p className="text-sm">Minimum {pkg.minGuests} guests</p>
        <Link href={`/packages/${pkg._id}`} className={buttonVariants()}>View Details</Link>
      </div>
    </article>
  );
}