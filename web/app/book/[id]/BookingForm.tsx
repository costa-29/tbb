"use client";

import { useState } from "react";

type PricingModelOption = "DAILY" | "CONTRACT" | "BOTH";

interface BuilderPricingInfo {
  pricingModel?: PricingModelOption | string | null;
  dayRate?: number | null;
  minContractRate?: number | null;
  contractTerms?: string | null;
}

export default function BookingForm({
  builderId,
  clientId,
  builderPricing,
}: {
  builderId: string;
  clientId: string;
  builderPricing?: BuilderPricingInfo;
}) {
  const [loading, setLoading] = useState(false);

  const model: PricingModelOption =
    builderPricing?.pricingModel === "CONTRACT" || builderPricing?.pricingModel === "BOTH"
      ? builderPricing.pricingModel
      : "DAILY";

  const [pricingType, setPricingType] = useState<"DAILY" | "CONTRACT">(
    model === "CONTRACT" ? "CONTRACT" : "DAILY"
  );
  const [estimatedDays, setEstimatedDays] = useState<string>("5");
  const [quotedAmount, setQuotedAmount] = useState<string>(
    builderPricing?.minContractRate ? String(builderPricing.minContractRate) : ""
  );

  const activeType: "DAILY" | "CONTRACT" =
    model === "DAILY" ? "DAILY" : model === "CONTRACT" ? "CONTRACT" : pricingType;

  const dayRate = builderPricing?.dayRate ?? 0;
  const parsedDays = Math.max(0, Number.parseInt(estimatedDays || "0", 10) || 0);
  const estimatedLaborTotal = dayRate * parsedDays;

  const handleSubmit = () => {
    setLoading(true);
  };

  return (
    <form
      action="/api/book-builder"
      method="POST"
      encType="multipart/form-data"
      onSubmit={handleSubmit}
    >
      <input type="hidden" name="builderId" value={builderId} />
      <input type="hidden" name="clientId" value={clientId} />
      <input type="hidden" name="pricingType" value={activeType} />

      {model === "BOTH" && (
        <div className="mb-4">
          <label className="form-label fw-bold small">How would you like to engage this builder?</label>
          <div className="btn-group w-100" role="group">
            <button
              type="button"
              className={`btn fw-bold ${activeType === "DAILY" ? "btn-primary" : "btn-outline-primary"}`}
              onClick={() => setPricingType("DAILY")}
            >
              Daily Rate
            </button>
            <button
              type="button"
              className={`btn fw-bold ${activeType === "CONTRACT" ? "btn-primary" : "btn-outline-primary"}`}
              onClick={() => setPricingType("CONTRACT")}
            >
              Contract / Quote
            </button>
          </div>
        </div>
      )}

      {activeType === "DAILY" ? (
        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <label className="form-label fw-bold small">Estimated Days Needed</label>
            <input
              type="number"
              name="estimatedDays"
              min={1}
              className="form-control bg-light border-0 shadow-sm"
              value={estimatedDays}
              onChange={(e) => setEstimatedDays(e.target.value)}
              required
            />
          </div>
          <div className="col-md-6 d-flex align-items-end">
            <div className="p-3 rounded bg-light w-100 small">
              <div className="text-muted">Builder Day Rate</div>
              <div className="fw-bold">
                {dayRate > 0 ? `TZS ${dayRate.toLocaleString()} / day` : "Set on confirmation"}
              </div>
              {dayRate > 0 && parsedDays > 0 && (
                <div className="text-primary fw-bold mt-1">
                  Est. Labor: TZS {estimatedLaborTotal.toLocaleString()}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <label className="form-label fw-bold small">Your Budget / Target Quote (TZS, Optional)</label>
            <input
              type="number"
              name="quotedAmount"
              min={0}
              className="form-control bg-light border-0 shadow-sm"
              placeholder={
                builderPricing?.minContractRate
                  ? `Min TZS ${builderPricing.minContractRate.toLocaleString()}`
                  : "Leave blank for builder quote"
              }
              value={quotedAmount}
              onChange={(e) => setQuotedAmount(e.target.value)}
            />
          </div>
          <div className="col-md-6 d-flex align-items-end">
            <div className="p-3 rounded bg-light w-100 small">
              <div className="text-muted">Contract Pricing</div>
              <div className="fw-bold">
                {builderPricing?.minContractRate
                  ? `From TZS ${builderPricing.minContractRate.toLocaleString()}`
                  : "Quote / Milestone Based"}
              </div>
              {builderPricing?.contractTerms && (
                <div className="text-muted mt-1">{builderPricing.contractTerms}</div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <label className="form-label fw-bold small">Full Name</label>
          <input type="text" name="guestName" className="form-control bg-light border-0 shadow-sm" placeholder="Your Name" required />
        </div>
        <div className="col-md-6">
          <label className="form-label fw-bold small">Email Address</label>
          <input type="email" name="guestEmail" className="form-control bg-light border-0 shadow-sm" placeholder="name@example.com" required />
        </div>
        <div className="col-md-6">
          <label className="form-label fw-bold small">Phone Number</label>
          <input type="tel" name="guestPhone" className="form-control bg-light border-0 shadow-sm" placeholder="0712 345 678" required />
        </div>
        <div className="col-md-6">
          <label className="form-label fw-bold small">Project Location</label>
          <input type="text" name="guestLocation" className="form-control bg-light border-0 shadow-sm" placeholder="e.g. Mbezi Beach" required />
        </div>
      </div>

      <div className="mb-4">
        <label className="form-label fw-bold small">Project Message / Description</label>
        <textarea name="message" className="form-control bg-light border-0 shadow-sm" rows={4} placeholder="Describe your project..." required></textarea>
      </div>

      <div className="mb-4">
        <label className="form-label fw-bold small">Upload Reference Images (Optional)</label>
        <input type="file" name="referenceImages" className="form-control bg-light border-0 shadow-sm" accept="image/*" multiple />
        <small className="text-muted">Upload pictures of the designs you want.</small>
      </div>

      <div className="alert alert-info small">
        <strong>Note:</strong> By sending this request, the builder will see your name, pricing preference, and message.
      </div>

      <button type="submit" className="btn btn-primary btn-lg w-100 fw-bold rounded-pill shadow-sm" disabled={loading}>
        {loading ? "Sending..." : activeType === "CONTRACT" ? "Request Contract Quote" : "Send Booking Request"}
      </button>
    </form>
  );
}