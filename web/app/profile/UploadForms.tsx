"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AddWorkForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const res = await fetch("/api/add-work", { method: "POST", body: formData });
      if (res.ok) {
        setMessage("Project uploaded successfully!");
        form.reset();
        router.refresh();
      } else {
        setMessage("Failed to upload project.");
      }
    } catch (error) {
      setMessage("An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-light p-3 rounded border mb-4">
      <h6 className="fw-bold mb-3">Upload a Completed Project</h6>
      {message && <div className="alert alert-info py-1 small">{message}</div>}
      <div className="row g-2">
        <div className="col-md-6">
          <input type="text" name="title" className="form-control" placeholder="Project Title" required />
        </div>
        <div className="col-md-6">
          <input type="file" name="image" className="form-control" accept="image/*" required />
        </div>
      </div>
      <button type="submit" className="btn btn-primary btn-sm mt-3 fw-bold px-4 rounded-pill" disabled={loading}>
        {loading ? "Uploading..." : "Upload Image"}
      </button>
    </form>
  );
}

export function AddMaterialForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const res = await fetch("/api/add-material", { method: "POST", body: formData });
      if (res.ok) {
        setMessage("Material added successfully!");
        form.reset();
        router.refresh();
      } else {
        setMessage("Failed to add material.");
      }
    } catch (error) {
      setMessage("An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-light p-3 rounded border mb-4">
      <h6 className="fw-bold mb-3">Add New Material</h6>
      {message && <div className="alert alert-info py-1 small">{message}</div>}
      <div className="row g-2">
        <div className="col-md-5">
          <input type="text" name="name" className="form-control" placeholder="Material Name" required />
        </div>
        <div className="col-md-3">
          <input type="number" name="price" className="form-control" placeholder="Price (TZS)" required />
        </div>
        <div className="col-md-4">
          <input type="file" name="image" className="form-control" accept="image/*" />
        </div>
      </div>
      <button type="submit" className="btn btn-success btn-sm mt-3 fw-bold px-4 rounded-pill" disabled={loading}>
        {loading ? "Adding..." : "Add to Inventory"}
      </button>
    </form>
  );
}

interface AcceptRequestButtonProps {
  bookingId: string;
  pricingType?: string | null;
  initialQuotedAmount?: number | null;
  initialQuoteNotes?: string | null;
}

export function AcceptRequestButton({
  bookingId,
  pricingType,
  initialQuotedAmount,
  initialQuoteNotes,
}: AcceptRequestButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [quotedAmount, setQuotedAmount] = useState<string>(
    typeof initialQuotedAmount === "number" ? String(initialQuotedAmount) : ""
  );
  const [quoteNotes, setQuoteNotes] = useState<string>(initialQuoteNotes || "");

  const isContract = pricingType === "CONTRACT";

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMessage("");

    const formData = new FormData();
    formData.append("bookingId", bookingId);

    if (isContract) {
      if (quotedAmount.trim()) {
        formData.append("quotedAmount", quotedAmount.trim());
      }
      if (quoteNotes.trim()) {
        formData.append("quoteNotes", quoteNotes.trim());
      }
    }

    try {
      const res = await fetch("/api/accept-request", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setStatusMessage(
          data.emailSent
            ? "Request accepted and confirmation email sent."
            : "Request accepted."
        );
        router.refresh();
      } else {
        setStatusMessage(data.error || "Failed to accept request.");
      }
    } catch {
      setStatusMessage("An error occurred while accepting the request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleAccept} className="w-100">
      {isContract && (
        <div className="bg-light border rounded p-3 mb-3">
          <div className="mb-2">
            <label className="form-label fw-bold small mb-1">
              Confirmed Contract Quote (TZS)
            </label>
            <input
              type="number"
              min={0}
              step={1}
              value={quotedAmount}
              onChange={(e) => setQuotedAmount(e.target.value)}
              className="form-control form-control-sm"
              placeholder="Enter final quoted amount in TZS"
            />
          </div>
          <div>
            <label className="form-label fw-bold small mb-1">
              Quote / Milestone Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={quoteNotes}
              onChange={(e) => setQuoteNotes(e.target.value)}
              className="form-control form-control-sm"
              placeholder="e.g. 40% mobilization, 60% on completion"
            />
          </div>
        </div>
      )}

      {statusMessage && (
        <div className="alert alert-info py-2 px-3 small mb-2">{statusMessage}</div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn btn-sm btn-success w-100 rounded-pill fw-bold py-2"
      >
        {loading
          ? "Accepting..."
          : isContract
          ? "Confirm Quote & Accept Request"
          : "Accept Request"}
      </button>
    </form>
  );
}