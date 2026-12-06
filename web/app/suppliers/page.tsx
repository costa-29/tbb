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

async function SupplierHeaderAuth() {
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

async function SuppliersContent({ query, location }: { query: string, location: string }) {
  await connection();

  const where: any = { role: 'SUPPLIER' };
  const and = [];

  if (query) {
    and.push({
      OR: [
        { fullName: { contains: query, mode: 'insensitive' } },
        { supplierProfile: { companyName: { contains: query, mode: 'insensitive' } } },
        { supplierProfile: { materialsSupplied: { has: query } } }
      ]
    });
  }
  if (location) {
    and.push({
      OR: [
        { supplierProfile: { deliveryAreas: { has: location } } },
        { supplierProfile: { businessLocation: { contains: location, mode: 'insensitive' } } }
      ]
    });
  }
  if (and.length > 0) where.AND = and;

  const suppliers = await prisma.user.findMany({
    where,
    include: { supplierProfile: true },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <>
      {suppliers.length === 0 ? (
        <div className="text-center py-5">
          <h4 className="text-muted">No suppliers found matching your search.</h4>
          <Link href="/suppliers" className="btn btn-outline-success mt-3 rounded-pill px-4">Clear Search</Link>
        </div>
      ) : (
        <div className="row g-4">
          {suppliers.map((supplier) => (
            <div className="col-md-6 col-lg-4" key={supplier.id}>
              <div className="card h-100 shadow-sm border-0">
                <img 
                  src={supplier.supplierProfile?.coverImage || "https://images.unsplash.com/photo-1535813547342-74a6c91b8f18?w=800&q=80"} 
                  className="card-img-top object-fit-cover" 
                  style={{ height: '220px' }} 
                  alt={supplier.supplierProfile?.companyName || "Supplier"} 
                />
                <div className="card-body p-4">
                  <h5 className="card-title fw-bold fs-4 mb-2" style={{ color: '#111827' }}>{supplier.supplierProfile?.companyName || supplier.fullName}</h5>
                  <p className="text-muted small mb-3">📍 {supplier.supplierProfile?.deliveryAreas?.join(', ') || 'Dar es Salaam'}</p>
                  
                  {supplier.supplierProfile?.deliveryPolicy && (
                    <p className="text-success small fw-medium mb-3">🚚 {supplier.supplierProfile.deliveryPolicy}</p>
                  )}

                  <div className="mb-0 mt-3">
                    <small className="text-muted text-uppercase fw-bold" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>Available Materials</small>
                    <div className="mt-2">
                      {supplier.supplierProfile?.materialsSupplied && supplier.supplierProfile.materialsSupplied.length > 0 ? (
                        supplier.supplierProfile.materialsSupplied.slice(0, 3).map((mat: string) => (
                          <span key={mat} className="badge bg-light text-dark border me-1 mb-1 px-2 py-1 fw-medium">{mat}</span>
                        ))
                      ) : (
                        <span className="text-muted small">No materials listed yet.</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    <Link href={`/supplier/${supplier.id}`} className="btn btn-outline-success w-100 fw-medium rounded-pill py-2">View Materials</Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default async function AllSuppliers({ 
  searchParams 
}: { 
  searchParams: Promise<{ query?: string, location?: string }> 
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
          <h3 className="m-0 fw-bold text-success">All Material Suppliers</h3>
          <Suspense fallback={<div style={{ width: "100px" }}></div>}>
            <SupplierHeaderAuth />
          </Suspense>
        </div>
      </nav>

      <div className="container">
        <form action="/suppliers" method="GET" className="bg-white p-2 rounded-pill shadow-sm border mb-4 mx-auto" style={{ maxWidth: '700px' }}>
          <div className="row g-2 align-items-center">
            <div className="col-md-5 border-end">
              <input type="text" name="query" defaultValue={query} className="form-control border-0 bg-transparent shadow-none" placeholder="Search material (e.g. Cement)" />
            </div>
            <div className="col-md-4">
              <input type="text" name="location" defaultValue={location} className="form-control border-0 bg-transparent shadow-none" placeholder="Location (e.g. Kariakoo)" />
            </div>
            <div className="col-md-3">
              <button type="submit" className="btn btn-success w-100 fw-bold rounded-pill">Search</button>
            </div>
          </div>
        </form>

        <Suspense fallback={
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status"></div>
            <p className="mt-3 text-muted">Loading suppliers...</p>
          </div>
        }>
          <SuppliersContent query={query} location={location} />
        </Suspense>
      </div>
    </div>
  );
}