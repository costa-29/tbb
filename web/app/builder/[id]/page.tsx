export const instant = false; // <-- FIXES THE ERROR

import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function BuilderProfile({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;

  const builder = await prisma.user.findUnique({
    where: { id: resolvedParams.id, role: "BUILDER" },
    include: {
      builderProfile: true,
      builderWorks: true,
    },
  });

  if (!builder) notFound();

  const profile = builder.builderProfile;
  const pricingModel: string = profile?.pricingModel || "DAILY";
  const showsDaily = pricingModel === "DAILY" || pricingModel === "BOTH";
  const showsContract = pricingModel === "CONTRACT" || pricingModel === "BOTH";

  const pricingLabel =
    pricingModel === "CONTRACT"
      ? "Contract / Quote"
      : pricingModel === "BOTH"
      ? "Daily & Contract"
      : "Daily Rate";

  return (
    <div className="min-vh-100 bg-light pb-5">
      {/* Navbar */}
      <nav className="navbar bg-white border-bottom py-3 mb-4 shadow-sm">
        <div className="container">
          <Link href="/" className="navbar-brand fw-bold fs-5 text-dark text-decoration-none">
            ← Back to Marketplace
          </Link>
        </div>
      </nav>

      <div className="container">
        <div className="row">
          {/* Left Column: Info & Hire */}
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center pt-5">
                {profile?.profileImage ? (
                  <img
                    src={profile.profileImage}
                    className="rounded-circle mx-auto mb-3 shadow object-fit-cover"
                    style={{ width: "100px", height: "100px" }}
                    alt="Profile"
                  />
                ) : (
                  <div
                    className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold fs-2 mx-auto mb-3 shadow"
                    style={{ width: "100px", height: "100px" }}
                  >
                    {builder.fullName.charAt(0)}
                  </div>
                )}
                <h3 className="fw-bold">{builder.fullName}</h3>
                <p className="text-muted mb-2">
                  📍 {profile?.serviceAreas?.join(", ") || "Dar es Salaam"}
                </p>
                <span className="badge bg-primary-subtle text-primary-emphasis px-3 py-2 rounded-pill">
                  {pricingLabel}
                </span>

                <div className="bg-light rounded p-3 text-start mt-4 border">
                  {showsDaily && (
                    <p className="mb-2">
                      <strong>Daily Rate:</strong>{" "}
                      {profile?.dayRate
                        ? `TZS ${profile.dayRate.toLocaleString()} / day`
                        : "Set on booking"}
                    </p>
                  )}

                  {showsContract && (
                    <div className="mb-2">
                      <p className="mb-1">
                        <strong>Contract Rate:</strong>{" "}
                        {profile?.minContractRate
                          ? `From TZS ${profile.minContractRate.toLocaleString()}`
                          : "Quote / Milestone based"}
                      </p>
                      {profile?.contractTerms && (
                        <div className="bg-white border rounded p-2 mt-1 small text-secondary">
                          <strong className="text-dark d-block mb-1">Contract & Milestone Terms</strong>
                          {profile.contractTerms}
                        </div>
                      )}
                    </div>
                  )}

                  {pricingModel === "BOTH" && (
                    <p className="mb-2 small text-primary">
                      Flexible booking: choose daily labor or request a contract quote.
                    </p>
                  )}

                  <p className="mb-1">
                    <strong>Experience:</strong> {profile?.yearsExperience ?? 0} years
                  </p>
                  <p className="mb-0">
                    <strong>Phone:</strong> {builder.phone || "Not provided"}
                  </p>
                </div>

                <Link
                  href={`/book/${builder.id}`}
                  className="btn btn-primary w-100 mt-3 py-2 fw-bold"
                >
                  Book This Builder
                </Link>

                <Link
                  href={`/review/${builder.id}`}
                  className="btn btn-outline-warning w-100 mt-2 py-2 fw-bold"
                >
                  ★ Leave a Review
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Bio & Portfolio */}
          <div className="col-md-8">
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-body">
                <h4 className="fw-bold mb-3">About Me</h4>
                <p className="text-secondary mb-4">{profile?.bio || "No bio provided."}</p>

                <h5 className="fw-bold">Specialties</h5>
                <div className="mb-0">
                  {profile?.specialties?.map((spec) => (
                    <span
                      key={spec}
                      className="badge bg-primary-subtle text-primary-emphasis me-2 mb-2 fs-6 px-3 py-2"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="card shadow-sm border-0">
              <div className="card-body">
                <h4 className="fw-bold mb-4">Completed Projects ({builder.builderWorks.length})</h4>

                {builder.builderWorks.length === 0 ? (
                  <p className="text-muted">No projects uploaded yet.</p>
                ) : (
                  <div className="row g-3">
                    {builder.builderWorks.map((work) => (
                      <div className="col-md-6" key={work.id}>
                        <div className="card h-100 shadow-sm border bg-light">
                          <img
                            src={work.imageUrl}
                            className="card-img-top object-fit-cover"
                            style={{ height: "180px" }}
                            alt={work.title}
                          />
                          <div className="card-body p-3 text-center">
                            <h6 className="fw-bold mb-0">{work.title}</h6>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}