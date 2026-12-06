"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ReviewForm({ targetUserId }: { targetUserId: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/submit-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId, rating, comment }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Review submitted successfully!");
        setTimeout(() => router.push(`/`), 2000);
      } else {
        setMessage(data.error || "Failed to submit review.");
      }
    } catch (error) {
      setMessage("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {message && <div className={`alert ${message.includes("success") ? "alert-success" : "alert-danger"}`}>{message}</div>}

      <div className="mb-4 text-center">
        <label className="form-label fw-bold mb-3 d-block">Select your rating</label>
        <div className="d-flex justify-content-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className="btn btn-link p-0 text-decoration-none"
              style={{ fontSize: '2.5rem', color: star <= rating ? '#ffc107' : '#e4e5e9' }}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <label className="form-label fw-bold">Your Comment (Optional)</label>
        <textarea
          className="form-control bg-light"
          rows={4}
          placeholder="Tell us about the quality of work, communication, etc..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        ></textarea>
      </div>

      <button type="submit" className="btn btn-primary btn-lg w-100 fw-bold rounded-pill" disabled={loading}>
        {loading ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}