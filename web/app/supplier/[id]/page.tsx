import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import SupplierProfileClient from "./SupplierProfileClient";

export default async function SupplierProfile({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;

  const supplier = await prisma.user.findUnique({
    where: { id: resolvedParams.id, role: 'SUPPLIER' },
    include: { 
      supplierProfile: true,
      supplierMaterials: true 
    }
  });

  if (!supplier) notFound();

  return (
    <div className="min-vh-100 bg-light pb-5">
      <nav className="navbar bg-white border-bottom py-3 mb-4 shadow-sm">
        <div className="container">
          <Link href="/" className="navbar-brand fw-bold fs-5 text-dark text-decoration-none">← Back to Marketplace</Link>
        </div>
      </nav>

      <div className="container">
        <div className="row">
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center pt-5">
                {supplier.supplierProfile?.coverImage ? (
                  <img src={supplier.supplierProfile.coverImage} className="rounded-circle mx-auto mb-3 shadow object-fit-cover" style={{ width: '100px', height: '100px' }} alt="Cover" />
                ) : (
                  <div className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center fw-bold fs-2 mx-auto mb-3 shadow" style={{ width: '100px', height: '100px' }}>
                    {supplier.supplierProfile?.companyName?.charAt(0) || supplier.fullName.charAt(0)}
                  </div>
                )}
                <h3 className="fw-bold">{supplier.supplierProfile?.companyName || supplier.fullName}</h3>
                <p className="text-muted">📍 {supplier.supplierProfile?.businessLocation || 'Dar es Salaam'}</p>
                
                <div className="bg-light rounded p-3 text-start mt-4 border">
                  <p className="mb-1"><strong>Contact:</strong> {supplier.fullName}</p>
                  <p className="mb-0"><strong>Phone:</strong> {supplier.phone || 'Not provided'}</p>
                </div>
                <button className="btn btn-success w-100 mt-3 py-2 fw-bold">Contact Supplier</button>
                
                {/* ADDED REVIEW BUTTON */}
                <Link href={`/review/${supplier.id}`} className="btn btn-outline-warning w-100 mt-2 py-2 fw-bold">
                  ★ Leave a Review
                </Link>
              </div>
            </div>
          </div>

          <div className="col-md-8">
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-body">
                <h4 className="fw-bold mb-3">Delivery Policy</h4>
                <div className="alert alert-success mb-0">
                  🚚 {supplier.supplierProfile?.deliveryPolicy || 'Contact for delivery details.'}
                </div>
              </div>
            </div>

            <SupplierProfileClient materials={supplier.supplierMaterials} supplierId={supplier.id} />
          </div>
        </div>
      </div>
    </div>
  );
}