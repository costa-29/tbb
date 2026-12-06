"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const animationStyles = `
  @keyframes smoothFadeIn {
    0% { opacity: 0; transform: translateY(15px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  .smooth-card {
    animation: smoothFadeIn 0.8s ease-out forwards;
  }
  .smooth-image {
    transition: transform 0.5s ease;
  }
  .smooth-card:hover .smooth-image {
    transform: scale(1.05);
  }
`;

function getRating(reviews: any[]) {
  if (!reviews || reviews.length === 0) return "New";
  const sum = reviews.reduce((acc, rev) => acc + rev.rating, 0);
  return (sum / reviews.length).toFixed(1);
}

function renderPricingFooter(profile: any) {
  const pricingModel: string = profile?.pricingModel || "DAILY";
  const dayRate: number | null = profile?.dayRate ?? null;
  const minContractRate: number | null = profile?.minContractRate ?? null;

  if (pricingModel === "CONTRACT") {
    return (
      <div>
        <small
          className="text-muted d-block"
          style={{
            fontSize: "0.75rem",
            textTransform: "uppercase",
            fontWeight: "bold",
            letterSpacing: "0.5px",
          }}
        >
          Contract / Quote
        </small>
        <span className="fw-bold fs-6" style={{ color: "#111827" }}>
          {minContractRate
            ? `From TZS ${minContractRate.toLocaleString()}`
            : "Quote Based"}
        </span>
      </div>
    );
  }

  if (pricingModel === "BOTH") {
    return (
      <div>
        <small
          className="text-muted d-block"
          style={{
            fontSize: "0.75rem",
            textTransform: "uppercase",
            fontWeight: "bold",
            letterSpacing: "0.5px",
          }}
        >
          Daily &amp; Contract
        </small>
        <span className="fw-bold fs-6" style={{ color: "#111827" }}>
          {dayRate ? `TZS ${dayRate.toLocaleString()}/day` : "Daily"}
        </span>
        {minContractRate && (
          <small className="text-muted d-block" style={{ fontSize: "0.75rem" }}>
            Contract from TZS {minContractRate.toLocaleString()}
          </small>
        )}
      </div>
    );
  }

  return (
    <div>
      <small
        className="text-muted d-block"
        style={{
          fontSize: "0.75rem",
          textTransform: "uppercase",
          fontWeight: "bold",
          letterSpacing: "0.5px",
        }}
      >
        Daily Rate
      </small>
      <span className="fw-bold fs-5" style={{ color: "#111827" }}>
        {dayRate ? `TZS ${dayRate.toLocaleString()}` : "Set on request"}
      </span>
    </div>
  );
}

export function RandomBuilders({ builders }: { builders: any[] }) {
  const [displayed, setDisplayed] = useState<any[]>([]);

  useEffect(() => {
    if (!builders || builders.length === 0) return;
    const pickRandom = () => {
      const shuffled = [...builders].sort(() => 0.5 - Math.random());
      setDisplayed(shuffled.slice(0, 3));
    };
    pickRandom();
    const interval = setInterval(pickRandom, 6000);
    return () => clearInterval(interval);
  }, [builders]);

  if (displayed.length === 0) return null;

  return (
    <>
      <style>{animationStyles}</style>
      {displayed.map((builder) => {
        const rating = getRating(builder.reviewsReceived);
        const pricingModel: string = builder.builderProfile?.pricingModel || "DAILY";
        const badgeLabel =
          pricingModel === "CONTRACT"
            ? "Contract"
            : pricingModel === "BOTH"
            ? "Daily + Contract"
            : "Daily Rate";

        return (
          <div className="col-md-6 col-lg-4 smooth-card" key={builder.id}>
            <div className="card h-100 shadow-sm border-0 overflow-hidden">
              <div className="position-relative overflow-hidden">
                <img
                  src={
                    builder.builderWorks?.[0]?.imageUrl ||
                    builder.builderProfile?.portfolioImages?.[0] ||
                    builder.builderProfile?.profileImage ||
                    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"
                  }
                  className="card-img-top object-fit-cover smooth-image"
                  style={{ height: "220px" }}
                  alt={builder.fullName}
                />
                <span
                  className="position-absolute top-0 start-0 bg-dark text-white px-3 py-1 m-3 rounded-pill shadow-sm fw-semibold"
                  style={{ fontSize: "0.75rem" }}
                >
                  {badgeLabel}
                </span>
                <div
                  className="position-absolute top-0 end-0 bg-white px-3 py-1 m-3 rounded-pill shadow-sm fw-bold text-dark"
                  style={{ fontSize: "0.85rem" }}
                >
                  ★ {rating}
                </div>
              </div>
              <div className="card-body p-4">
                <h5 className="card-title fw-bold mb-1 fs-4" style={{ color: "#111827" }}>
                  {builder.fullName}
                </h5>
                <p className="text-muted small mb-3">
                  📍 {builder.builderProfile?.serviceAreas?.join(", ") || "Dar es Salaam"}
                </p>
                <p
                  className="card-text text-secondary mb-3"
                  style={{
                    fontSize: "0.95rem",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {builder.builderProfile?.bio || "Professional builder ready to work."}
                </p>
                <div className="mb-0">
                  {builder.builderProfile?.specialties?.map((spec: string) => (
                    <span
                      key={spec}
                      className="badge bg-light text-dark border me-1 mb-1 px-2 py-1 fw-medium"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
              <div className="card-footer bg-white border-top-0 p-4 pt-0">
                <div className="d-flex justify-content-between align-items-center mt-2">
                  {renderPricingFooter(builder.builderProfile)}
                  <div className="d-flex gap-2">
                    <Link
                      href={`/builder/${builder.id}`}
                      className="btn btn-outline-secondary btn-sm px-3 fw-medium rounded-pill"
                    >
                      Details
                    </Link>
                    <Link
                      href={`/book/${builder.id}`}
                      className="btn btn-primary btn-sm px-3 fw-medium rounded-pill"
                    >
                      Book
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}

export function RandomSuppliers({ suppliers }: { suppliers: any[] }) {
  const [displayed, setDisplayed] = useState<any[]>([]);

  useEffect(() => {
    if (!suppliers || suppliers.length === 0) return;
    const pickRandom = () => {
      const shuffled = [...suppliers].sort(() => 0.5 - Math.random());
      setDisplayed(shuffled.slice(0, 3));
    };
    pickRandom();
    const interval = setInterval(pickRandom, 6000);
    return () => clearInterval(interval);
  }, [suppliers]);

  if (displayed.length === 0) return null;

  return (
    <>
      <style>{animationStyles}</style>
      {displayed.map((supplier) => {
        const rating = getRating(supplier.reviewsReceived);
        return (
          <div className="col-md-6 col-lg-4 smooth-card" key={supplier.id}>
            <div className="card h-100 shadow-sm border-0 overflow-hidden">
              <div className="overflow-hidden position-relative">
                <img
                  src={
                    supplier.supplierProfile?.coverImage ||
                    "https://images.unsplash.com/photo-1535813547342-74a6c91b8f18?w=800&q=80"
                  }
                  className="card-img-top object-fit-cover smooth-image"
                  style={{ height: "220px" }}
                  alt={supplier.supplierProfile?.companyName || "Supplier"}
                />
                <div
                  className="position-absolute top-0 end-0 bg-white px-3 py-1 m-3 rounded-pill shadow-sm fw-bold text-dark"
                  style={{ fontSize: "0.85rem" }}
                >
                  ★ {rating}
                </div>
              </div>
              <div className="card-body p-4">
                <h5 className="card-title fw-bold fs-4 mb-2" style={{ color: "#111827" }}>
                  {supplier.supplierProfile?.companyName || supplier.fullName}
                </h5>
                <p className="text-muted small mb-3">
                  📍 {supplier.supplierProfile?.deliveryAreas?.join(", ") || "Dar es Salaam"}
                </p>

                {supplier.supplierProfile?.deliveryPolicy && (
                  <p className="text-success small fw-medium mb-3">
                    🚚 {supplier.supplierProfile.deliveryPolicy}
                  </p>
                )}

                <div className="mb-0 mt-3">
                  <small
                    className="text-muted text-uppercase fw-bold"
                    style={{ fontSize: "0.7rem", letterSpacing: "0.5px" }}
                  >
                    Available Materials
                  </small>
                  <div className="mt-2">
                    {supplier.supplierProfile?.materialsSupplied &&
                    supplier.supplierProfile.materialsSupplied.length > 0 ? (
                      supplier.supplierProfile.materialsSupplied.slice(0, 3).map((mat: string) => (
                        <span
                          key={mat}
                          className="badge bg-light text-dark border me-1 mb-1 px-2 py-1 fw-medium"
                        >
                          {mat}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted small">No materials listed yet.</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="card-footer bg-white border-top-0 p-4 pt-0">
                <Link
                  href={`/supplier/${supplier.id}`}
                  className="btn btn-outline-success w-100 fw-medium rounded-pill py-2"
                >
                  View Materials
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}