"use client";

import PublicFormProtection, { usePublicFormProtection } from "./PublicFormProtection";

import { useState } from "react";
import StarRating from "./StarRating";
import { Button, Card, FormError, Input, Label, Textarea } from "./ui";

export default function ReviewForm() {
  const protection = usePublicFormProtection("review");
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!protection.ready) return;
    setStatus("submitting");
    setErrorMessage("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, rating, comment, ...protection.payload(e.currentTarget) }),
      });

      if (!res.ok) {
        if (res.status === 400) protection.retry();
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      setStatus("done");
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  if (status === "done") {
    return (
      <Card className="p-6 text-center" role="status" tabIndex={-1}
        ref={(element) => { element?.focus(); }}>
        <p className="text-xl font-medium">Thank you for your review</p>
        <p className="mt-1 text-base text-muted">
          It&rsquo;ll show up here once we&rsquo;ve approved it.
        </p>
      </Card>
    );
  }

  return (
    <Card id="leave-review" className="scroll-mt-24 p-4 sm:p-6">
      <form onSubmit={handleSubmit}>
        <h2 className="mb-2 text-2xl font-medium">Leave a review</h2>
        <PublicFormProtection protection={protection} />
        <div className="mb-4" />

        <div className="space-y-4">
          <div>
            <Label htmlFor="review-name">Your name</Label>
            <p id="review-name-hint" className="-mt-1 mb-2 text-base text-muted">A first name is fine. It shows with your review.</p>
            <Input
              aria-describedby="review-name-hint"
              autoComplete="given-name"
              id="review-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <p className="mb-1 text-base font-semibold">Your rating</p>
            <StarRating value={rating} onChange={setRating} />
          </div>

          <div>
            <Label htmlFor="review-comment">How did the party go?</Label>
            <Textarea
              id="review-comment"
              required
              rows={3}
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          {status === "error" && <FormError>{errorMessage}</FormError>}

          <Button type="submit" variant="ink" disabled={status === "submitting" || !protection.ready}>
            {status === "submitting" ? "Sending…" : "Send my review"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
