import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { RandomBuilders, RandomSuppliers } from "./Randomizer";
import Link from "next/link";

// Force Next.js to never cache this page
export const dynamic = "force-dynamic";

const scrollStyles = `
  html {
    scroll-behavior: smooth;
  }
  @keyframes bounceDown {
    0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
    40% { transform: translateY(10px); }
    60% { transform: translateY(5px); }
  }
  .bounce-arrow {
    animation: bounceDown 2s infinite;
    display: inline-block;
  }
`;

// Helper function to shuffle arrays randomly
function shuffleArray(array: any[]) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; location?: string }>;
}) {
  await connection();
  
  const resolvedParams = await searchParams;
  const query = resolvedParams.query || "";
  const location = resolvedParams.location || "";

  const builderWhere: any = { role: "BUILDER", isActive: true };
  const builderAnd = [];

  if (query) {
    builderAnd.push({
      OR: [
        { fullName: { contains: query, mode: "insensitive" } },
        { builderProfile: { specialties: { has: query } } },
      ],
    });
  }
  if (location) {
    builderAnd.push({ builderProfile: { serviceAreas: { has: location } } });
  }
  if (builderAnd.length > 0) builderWhere.AND = builderAnd;

  const supplierWhere: any = { role: "SUPPLIER", isActive: true };
  const supplierAnd = [];

  if (query) {
    supplierAnd.push({
      OR: [
        { fullName: { contains: query, mode: "insensitive" } },
        { supplierProfile: { companyName: { contains: query, mode: "insensitive" } } },
        { supplierProfile: { materialsSupplied: { has: query } } },
      ],
    });
  }
  if (location) {
    supplierAnd.push({
      OR: [
        { supplierProfile: { deliveryAreas: { has: location } } },
        { supplierProfile: { businessLocation: { contains: location, mode: "insensitive" } } },
      ],
    });
  }
  if (supplierAnd.length > 0) supplierWhere.AND = supplierAnd;

  const rawBuilders = await prisma.user.findMany({
    where: builderWhere,
    include: {
      builderProfile: true,
      builderWorks: true,
      reviewsReceived: true,
    },
  });

  const rawSuppliers = await prisma.user.findMany({
    where: supplierWhere,
    include: { supplierProfile: true, reviewsReceived: true },
  });

  // Shuffle the results so everyone gets a fair chance
  const builders = shuffleArray(rawBuilders);
  const suppliers = shuffleArray(rawSuppliers);

  return (
    <div className="min-vh-100 bg-light">
      <style>{scrollStyles}</style>

      <header className="bg-white py-5 border-bottom">
        <div className="container py-4 text-center">
          <h1
            className="display-4 fw-bold mb-3"
            style={{ color: "#111827", letterSpacing: "-1px" }}
          >
            Build your dream home with <br className="d-none d-md-block" />
            <span className="text-primary">trusted professionals</span>.
          </h1>
          <p className="lead text-muted mb-5 mx-auto fs-5" style={{ maxWidth: "700px" }}>
            Connect with verified local contractors, manage your project, and order building
            materials all in one place in Dar es Salaam.
          </p>

          <div
            className="bg-white p-2 rounded-pill shadow-lg border mx-auto"
            style={{ maxWidth: "850px" }}
          >
            <form action="/" method="GET" className="row g-2 align-items-center">
              <div className="col-md-5 border-end">
                <input
                  type="text"
                  name="query"
                  defaultValue={query}
                  className="form-control form-control-lg border-0 bg-transparent shadow-none"
                  placeholder="What do you need? (e.g. Masonry, Cement)"
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  name="location"
                  defaultValue={location}
                  className="form-control form-control-lg border-0 bg-transparent shadow-none"
                  placeholder="Location (e.g. Kinondoni, Kariakoo)"
                />
              </div>
              <div className="col-md-3">
                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100 fw-bold rounded-pill shadow-sm"
                >
                  Search
                </button>
              </div>
            </form>
          </div>

          {(query || location) && (
            <div className="mt-3">
              <Link href="/" className="text-muted small text-decoration-none">
                Clear search results ✕
              </Link>
            </div>
          )}
        </div>
      </header>

      <div className="container my-4">
        <div
          className="card border-0 rounded-4 shadow-lg overflow-hidden"
          style={{ background: "linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)" }}
        >
          <div className="card-body p-4 text-center text-white position-relative">
            <h2 className="fw-bold mb-2" style={{ fontSize: "1.75rem" }}>
              Are you a builder or supplier?
            </h2>
            <p className="mb-3 mx-auto" style={{ maxWidth: "600px", color: "#e2e8f0" }}>
              Join Trust Bongo Builders today. Create a profile, upload your portfolio, and connect
              with clients in Dar es Salaam.
            </p>
            <Link
              href="/register"
              className="btn btn-light text-primary fw-bold px-4 py-2 rounded-pill shadow-sm"
            >
              Register Now
            </Link>
          </div>
        </div>
      </div>

      <div className="text-center pb-4">
        <a href="#marketplace" className="text-decoration-none text-muted">
          <small
            className="d-block mb-1 text-uppercase fw-bold"
            style={{ letterSpacing: "1px" }}
          >
            Scroll to explore
          </small>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="30"
            height="30"
            fill="currentColor"
            className="bi bi-chevron-double-down bounce-arrow text-primary"
            viewBox="0 0 16 16"
          >
            <path
              fillRule="evenodd"
              d="M1.646 6.646a.5.5 0 0 1 .708 0L8 12.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"
            />
            <path
              fillRule="evenodd"
              d="M1.646 2.646a.5.5 0 0 1 .708 0L8 8.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"
            />
          </svg>
        </a>
      </div>

      <main className="bg-light pb-5" id="marketplace">
        <div className="container py-5">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <h2
                className="fw-bold"
                style={{ color: "#111827", fontSize: "1.75rem", letterSpacing: "-0.5px" }}
              >
                Top Rated Contractors
              </h2>
              <p className="text-muted mb-0">Verified professionals ready to work on your project.</p>
            </div>
            <Link href="/builders" className="btn btn-outline-primary rounded-pill px-4 fw-medium">
              View All
            </Link>
          </div>

          {builders.length === 0 ? (
            <p className="text-muted mb-5">No builders found matching your search.</p>
          ) : (
            <div className="row g-4 mb-5">
              <RandomBuilders builders={builders} />
            </div>
          )}

          <div className="d-flex justify-content-between align-items-end mb-4 mt-5">
            <div>
              <h2
                className="fw-bold"
                style={{ color: "#111827", fontSize: "1.75rem", letterSpacing: "-0.5px" }}
              >
                Material Suppliers
              </h2>
              <p className="text-muted mb-0">
                Order construction materials directly from trusted vendors.
              </p>
            </div>
            <Link href="/suppliers" className="btn btn-outline-success rounded-pill px-4 fw-medium">
              View All
            </Link>
          </div>

          {suppliers.length === 0 ? (
            <p className="text-muted">No suppliers found matching your search.</p>
          ) : (
            <div className="row g-4">
              <RandomSuppliers suppliers={suppliers} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}