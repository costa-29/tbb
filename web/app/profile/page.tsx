import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import ProfileForm from "./ProfileForm";
import { AddWorkForm, AddMaterialForm } from "./UploadForms";
import CollapsibleSection from "./CollapsibleSection";

async function ProfileContent() {
  const cookieStore = await cookies();
  const token = cookieStore.get("tbb_token")?.value;
  
  const session = await getSession(token);
  if (!session?.userId) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { 
      builderProfile: true, 
      supplierProfile: true,
      supplierMaterials: true, 
      builderWorks: true,      
      builderBookings: {
        where: { status: 'PENDING', isViewed: false },
        include: { client: true }
      },
      supplierOrders: {
        where: { status: 'PENDING' },
        include: { client: true }
      }
    }
  });

  if (!user) redirect("/login");

  // Automatically redirect Admins to the Admin Dashboard
  if (user.role === "ADMIN") {
    redirect("/admin");
  }

  const isBuilder = user.role === "BUILDER";

  return (
    <div className="min-vh-100 bg-light pb-5">
      <nav className="navbar bg-white border-bottom py-3 mb-4 shadow-sm">
        <div className="container">
          <Link href="/" className="navbar-brand fw-bold fs-5 text-dark text-decoration-none">← Back to Marketplace</Link>
          <div className="d-flex align-items-center gap-3">
            <h4 className="m-0 fw-bold text-primary">Dashboard</h4>
            <form action={logoutAction} className="m-0">
              <button type="submit" className="btn btn-danger rounded-pill px-4 fw-medium">
                Logout
              </button>
            </form>
          </div>
        </div>
      </nav>

      <div className="container">
        <div className="row g-4">
          
          {/* LEFT SIDEBAR */}
          <div className="col-md-4">
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-body text-center pt-5">
                {isBuilder && user.builderProfile?.profileImage ? (
                   <img src={user.builderProfile.profileImage} className="rounded-circle mx-auto mb-3 shadow object-fit-cover" style={{ width: '100px', height: '100px' }} alt="Profile" />
                ) : (
                  <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold fs-2 mx-auto mb-3 shadow" style={{ width: '100px', height: '100px' }}>
                    {user.fullName.charAt(0)}
                  </div>
                )}
                <h4 className="fw-bold">{user.fullName}</h4>
                <span className={`badge px-3 py-2 rounded-pill ${isBuilder ? 'bg-primary' : 'bg-success'}`}>{user.role}</span>
              </div>
            </div>

            {/* REQUESTS SECTION */}
            {isBuilder ? (
              <div className="card shadow-sm border-0">
                <div className="card-header bg-white fw-bold pt-3 pb-0 border-0 d-flex justify-content-between align-items-center">
                  <h5 className="fw-bold text-dark mb-0">New Requests</h5>
                  <Link href="/history" className="text-primary small text-decoration-none fw-bold">View History</Link>
                </div>
                <div className="card-body">
                  {user.builderBookings.length === 0 ? (
                    <p className="text-muted small mb-0">No new requests yet.</p>
                  ) : (
                    user.builderBookings.map((req) => (
                      <div key={req.id} className="border rounded p-3 mb-3 bg-light shadow-sm">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <p className="fw-bold mb-0 text-dark">{req.client?.fullName || req.guestName || "Client"}</p>
                          <span className="badge bg-warning text-dark">Pending</span>
                        </div>
                        <p className="text-muted small mb-2" style={{ fontSize: '0.75rem' }}>
                          Received: {new Date(req.createdAt).toLocaleString()}
                        </p>
                        <Link href={`/request/${req.id}`} className="btn btn-sm btn-primary w-100 rounded-pill fw-bold mt-2">
                          View Details & Accept
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              /* SUPPLIER ORDERS SECTION */
              <div className="card shadow-sm border-0">
                <div className="card-header bg-white fw-bold pt-3 pb-0 border-0">
                  <h5 className="fw-bold text-dark mb-0">Material Orders</h5>
                </div>
                <div className="card-body">
                  {user.supplierOrders.length === 0 ? (
                    <p className="text-muted small mb-0">No new material orders yet.</p>
                  ) : (
                    user.supplierOrders.map((order) => (
                      <div key={order.id} className="border rounded p-3 mb-3 bg-light shadow-sm">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <p className="fw-bold mb-0 text-dark">
                            {order.clientName || (order.client ? order.client.fullName : "Guest Customer")}
                          </p>
                          <span className="badge bg-warning text-dark">Pending</span>
                        </div>
                        <p className="text-muted small mb-2" style={{ fontSize: '0.75rem' }}>
                          Ordered: {new Date(order.createdAt).toLocaleString()}
                        </p>
                        <p className="text-muted small mb-2">
                          Total: TZS {order.totalAmount.toLocaleString()}
                        </p>
                        <Link href={`/supplier-order/${order.id}`} className="btn btn-sm btn-success w-100 rounded-pill fw-bold mt-2">
                          View Order Details
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* MAIN FORM */}
          <div className="col-md-8">
            
            <CollapsibleSection title="Manage Your Profile" defaultOpen={true}>
              <ProfileForm user={user} isBuilder={isBuilder} />
            </CollapsibleSection>

            {isBuilder && (
              <CollapsibleSection title={`My Built Projects (${user.builderWorks.length} items)`}>
                <AddWorkForm />
                <div className="row g-3 mt-2">
                  {user.builderWorks.length === 0 ? (
                    <p className="text-muted">You haven't uploaded any projects yet.</p>
                  ) : (
                    user.builderWorks.map((work) => (
                      <div key={work.id} className="col-md-6">
                        <div className="card h-100 border-0 shadow-sm bg-light">
                          <img 
                            src={work.imageUrl} 
                            className="card-img-top object-fit-cover" 
                            style={{ height: '150px' }} 
                            alt={work.title} 
                          />
                          <div className="card-body p-3">
                            <h6 className="fw-bold mb-0">{work.title}</h6>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CollapsibleSection>
            )}

            {!isBuilder && (
              <CollapsibleSection title={`My Inventory (${user.supplierMaterials.length} items)`}>
                <AddMaterialForm />
                <div className="row g-3 mt-2">
                  {user.supplierMaterials.length === 0 ? (
                    <p className="text-muted">You haven't added any materials yet.</p>
                  ) : (
                    user.supplierMaterials.map((mat) => (
                      <div key={mat.id} className="col-md-6">
                        <div className="card h-100 border-0 shadow-sm bg-light">
                          {mat.image && (
                            <img 
                              src={mat.image} 
                              className="card-img-top object-fit-cover" 
                              style={{ height: '120px' }} 
                              alt={mat.name} 
                            />
                          )}
                          <div className="card-body p-3">
                            <h6 className="fw-bold mb-1">{mat.name}</h6>
                            <p className="text-success fw-bold mb-0">TZS {mat.price.toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CollapsibleSection>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

// The wrapper with Suspense
export default function ProfilePage() {
  return (
    <Suspense fallback={
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-3 text-muted">Loading dashboard...</p>
      </div>
    }>
      <ProfileContent />
    </Suspense>
  );
}