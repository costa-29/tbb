import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { connection } from "next/server";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback_secret_for_development_only"
);

async function logoutAction() {
  "use server";
  const cookieStore = await cookies();
  cookieStore.delete("tbb_token");
  redirect("/");
}

async function BuilderHeaderAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("tbb_token")?.value;

  if (!token) {
    return <div style={{ width: "100px" }}></div>;
  }

  try {
    await jwtVerify(token, secret);
  } catch {
    return <div style={{ width: "100px" }}></div>;
  }

  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="btn btn-danger rounded-pill px-4 fw-medium"
      >
        Logout
      </button>
    </form>
  );
}

function renderPricingDisplay(profile: any) {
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

// 1. Move the data fetching into its own component
async function BuildersContent({ query, location }: { query: string; location: string }) {
  await connection();

  const where: any = { role: "BUILDER" };
  const and = [];

  if (query) {
    and.push({
      OR: [
        { fullName: { contains: query, mode: "insensitive" } },
        { builderProfile: { specialties: { has: query } } },
      ],
    });
  }
  if (location) {
    and.push({ builderProfile: { serviceAreas: { has: location } } });
  }
  if (and.length > 0) where.AND = and;

  const builders = await prisma.user.findMany({
    where,
    include: { builderProfile: true, builderWorks: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      {builders.length === 0 ? (
        <div className="text-center py-5">
          <h4 className="text-muted">No builders found matching your search.</h4>
          <Link href="/builders" className="btn btn-outline-primary mt-3 rounded-pill px-4">
            Clear Search
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          {builders.map((builder) => {
            const pricingModel: string = builder.builderProfile?.pricingModel || "DAILY";
            const badgeLabel =
              pricingModel === "CONTRACT"
                ? "Contract"
                : pricingModel === "BOTH"
                ? "Daily + Contract"
                : "Daily Rate";

            return (
              <div className="col-md-6 col-lg-4" key={builder.id}>
                <div className="card h-100 shadow-sm border-0">
                  <div className="position-relative">
                    <img
                      src={
                        builder.builderWorks?.[0]?.imageUrl ||
                        builder.builderProfile?.portfolioImages?.[0] ||
                        builder.builderProfile?.profileImage ||
                        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"
                      }
                      className="card-img-top object-fit-cover"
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
                      ★ 4.8
                    </div>
                  </div>
                  <div className="card-body p-4">
                    <h5 className="card-title fw-bold mb-1 fs-4">{builder.fullName}</h5>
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
                    <div className="mb-3">
                      {builder.builderProfile?.specialties?.map((spec: string) => (
                        <span
                          key={spec}
                          className="badge bg-light text-dark border me-1 mb-1 px-2 py-1 fw-medium"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-4">
                      {renderPricingDisplay(builder.builderProfile)}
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
        </div>
      )}
    </>
  );
}

// 2. The page component wraps it in Suspense
export default async function AllBuilders({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; location?: string }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams.query || "";
  const location = resolvedParams.location || "";

  return (
    <div className="min-vh-100 bg-light pb-5">
      <nav className="navbar bg-white border-bottom py-3 mb-4 shadow-sm">
        <div className="container">
          <Link href="/" className="navbar-brand fw-bold fs-5 text-dark text-decoration-none">
            ← Back to Home
          </Link>
          <h3 className="m-0 fw-bold text-primary">All Contractors</h3>
          <Suspense fallback={<div style={{ width: "100px" }}></div>}>
            <BuilderHeaderAuth />
          </Suspense>
        </div>
      </nav>

      <div className="container">
        <form
          action="/builders"
          method="GET"
          className="bg-white p-2 rounded-pill shadow-sm border mb-4 mx-auto"
          style={{ maxWidth: "700px" }}
        >
          <div className="row g-2 align-items-center">
            <div className="col-md-5 border-end">
              <input
                type="text"
                name="query"
                defaultValue={query}
                className="form-control border-0 bg-transparent shadow-none"
                placeholder="Search specialty (e.g. Masonry)"
              />
            </div>
            <div className="col-md-4">
              <input
                type="text"
                name="location"
                defaultValue={location}
                className="form-control border-0 bg-transparent shadow-none"
                placeholder="Location (e.g. Kinondoni)"
              />
            </div>
            <div className="col-md-3">
              <button type="submit" className="btn btn-primary w-100 fw-bold rounded-pill">
                Search
              </button>
            </div>
          </div>
        </form>

        <Suspense
          fallback={
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
              <p className="mt-3 text-muted">Loading builders...</p>
            </div>
          }
        >
          <BuildersContent query={query} location={location} />
        </Suspense>
      </div>
    </div>
  );
}