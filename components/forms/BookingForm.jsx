"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import FormField from "./FormField";

const eventTypes = ["Wedding", "Corporate", "Birthday", "Outdoor", "Family Gathering", "Other"];
const tomorrow = () =>
  new Date(Date.now() + 86400000).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

function Fields({ pkg, needsPhone }) {
  const [booking, setBooking] = useState(null);
  const schema = z.object({
    eventType: z.string().min(1, "Choose an event type"),
    eventDate: z.string().refine((v) => v >= tomorrow(), "Choose a future date"),
    location: z.string().trim().min(5, "Enter the full location").max(200),
    guestCount: z.coerce.number().int("Whole number only").min(pkg.minGuests, `At least ${pkg.minGuests} guests`).max(5000),
    specialRequirements: z.string().trim().max(1000),
    phone: needsPhone ? z.string().trim().regex(/^\+?\d{10,15}$/, "Enter 10–15 digits") : z.string().optional(),
  });

  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { eventType: "", eventDate: "", location: "", guestCount: pkg.minGuests, specialRequirements: "" },
  });
  const guests = Number(useWatch({ control, name: "guestCount" })) || 0;

  async function submit(values) {
    try {
      const { data } = await api("/bookings", { auth: true, method: "POST", body: { ...values, packageId: pkg._id } });
      setBooking(data);
      toast.success("Booking request sent");
    } catch (error) {
      toast.error(error.message);
    }
  }

  if (booking) {
    return (
      <div className="space-y-3 rounded-xl border bg-card p-6">
        <h2 className="text-2xl">Request {booking.bookingNumber} sent</h2>
        <p>Total: ৳{booking.totalAmount}. You pay after the event is completed.</p>
        <Link href="/dashboard/customer" className={buttonVariants()}>Go to dashboard</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <h1 className="text-3xl font-semibold text-primary">Book {pkg.name}</h1>
      <div className="space-y-2">
        <Label htmlFor="eventType">Event type</Label>
        <select id="eventType" className="h-9 w-full rounded-md border border-input bg-card px-3" {...register("eventType")}>
          <option value="">Choose one</option>
          {eventTypes.map((type) => <option key={type}>{type}</option>)}
        </select>
        {errors.eventType && <p className="text-sm text-destructive">{errors.eventType.message}</p>}
      </div>
      <FormField label="Event date" type="date" min={tomorrow()} {...register("eventDate")} error={errors.eventDate?.message} />
      <FormField label="Location" {...register("location")} error={errors.location?.message} />
      <FormField label="Number of guests" type="number" min={pkg.minGuests} {...register("guestCount")} error={errors.guestCount?.message} />
      {needsPhone && <FormField label="Phone" type="tel" {...register("phone")} error={errors.phone?.message} />}
      <div className="space-y-2">
        <Label htmlFor="specialRequirements">Special requirements (optional)</Label>
        <Textarea id="specialRequirements" maxLength={1000} {...register("specialRequirements")} />
      </div>
      <p className="rounded-xl bg-secondary p-4 font-semibold">
        ৳{pkg.pricePerPerson} × {guests} guests = ৳{pkg.pricePerPerson * guests}
      </p>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send booking request"}
      </Button>
    </form>
  );
}

export default function BookingForm() {
  const { id } = useParams();
  const [state, setState] = useState({});

  useEffect(() => {
    let ignore = false;
    Promise.all([api(`/packages/${encodeURIComponent(id)}`), api("/users/me", { auth: true })])
      .then(([pkg, user]) => { if (!ignore) setState({ id, pkg: pkg.data, needsPhone: !user.data.phone }); })
      .catch((e) => { if (!ignore) setState({ id, error: e.message }); });
    return () => { ignore = true; };
  }, [id]);

  if (state.id !== id) return <p role="status">Loading booking form…</p>;
  if (state.error) return <p role="alert" className="text-destructive">{state.error}</p>;
  return <Fields key={id} pkg={state.pkg} needsPhone={state.needsPhone} />;
}