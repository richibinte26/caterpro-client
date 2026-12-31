"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";

export default function ReviewForm({ bookingId }) {
  const [review, setReview] = useState(undefined);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api(`/reviews/booking/${bookingId}`, { auth: true })
      .then(({ data }) => setReview(data))
      .catch((e) => setError(e.message));
  }, [bookingId]);

  if (error) return <p role="alert" className="text-destructive">{error}</p>;
  if (review === undefined) return <p role="status">Loading review…</p>;
  if (review) return <p className="rounded-xl bg-secondary p-4">Your review ({review.rating}/5): {review.comment}</p>;

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      const { data } = await api("/reviews", {
        auth: true,
        method: "POST",
        body: { bookingId, rating: Number(form.get("rating")), comment: form.get("comment") },
      });
      setReview(data);
      toast.success("Review submitted");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border bg-card p-4">
      <h2 className="text-xl">Review this event</h2>
      <select name="rating" required defaultValue="" aria-label="Rating" className="h-9 rounded-md border border-input bg-card px-3">
        <option value="" disabled>Rating</option>
        {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}
      </select>
      <Textarea name="comment" required minLength={10} maxLength={500} aria-label="Comment" placeholder="How was the food and service?" />
      <Button type="submit" disabled={saving}>{saving ? "Sending…" : "Submit review"}</Button>
    </form>
  );
}