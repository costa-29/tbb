import { unstable_noStore as noStore } from "next/cache";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
import { getSession } from "@/lib/auth";
import UserActions from "./UserActions";
import ReviewActions from "./ReviewActions";
import CollapsibleSection from "../profile/CollapsibleSection";

async function logoutAction() {
  "use server";
  const cookieStore = await cookies();
  cookieStore.delete("tbb_token");
  redirect("/login");
}

export default async function AdminDashboard() {
  noStore(); // Disables all caching for this page

  const cookieStore = await cookies();
  const token = cookieStore.get("tbb_token")?.value;
  
  // Use the session helper to safely verify the user
  const session = await getSession(token);
  if (!session || session.role !== "ADMIN") {
    redirect("/login");
  }

  // Fetch Users
  const users = await prisma.user.findMany({
    where: { OR: [{ role: "BUILDER" }, { role: "SUPPLIER" }] },
    include: { builderProfile: true, supplierProfile: true },
    orderBy: { createdAt: "desc" }
  });

  // Fetch Reviews
  const reviews = await prisma.review.findMany({
    include: { author: true, targetUser: true },
    orderBy: { createdAt: "desc" }
  });

  // Stats
  const totalBuilders = users.filter(u => u.role === "BUILDER").length;
  const totalSuppliers = users.filter(u => u.role === "SUPPLIER").length;
  const totalReviews = reviews.length;

  return (
    <div className="min-vh-100 bg-light pb-5">
      <nav className="navbar bg-white border-bottom py-3 mb-4 shadow-sm">
        <div className="container">
          <Link href="/" className="navbar-brand fw-bold fs-5 text-dark text-decoration-none">← Back to Site</Link>
          <h3 className="m-0 fw-bold text-danger">Admin Control Center</h3>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-danger rounded-pill px-4 fw-medium">
              Logout
            </button>
          </form>
        </div>
      </nav>

      <div className="container">
        
        {/* STATS CARDS */}
        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="card shadow-sm border-0 bg-primary text-white">
              <div className="card-body">
                <h6 className="text-uppercase fw-bold">Total Professionals</h6>
                <h2 className="mb-0 fw-bold">{totalBuilders + totalSuppliers}</h2>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card shadow-sm border-0 bg-success text-white">
              <div className="card-body">
                <h6 className="text-uppercase fw-bold">Total Reviews</h6>
                <h2 className="mb-0 fw-bold">{totalReviews}</h2>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card shadow-sm border-0 bg-warning text-dark">
              <div className="card-body">
                <h6 className="text-uppercase fw-bold">Pending Verifications</h6>
                <h2 className="mb-0 fw-bold">
                  {users.filter(u => !(u.role === "BUILDER" ? u.builderProfile?.isVerified : u.supplierProfile?.isVerified)).length}
                </h2>
              </div>
            </div>
          </div>
        </div>

        {/* MANAGE USERS */}
        <CollapsibleSection title="Manage Professionals" defaultOpen={true}>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Name / Company</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isVerified = user.role === "BUILDER" ? user.builderProfile?.isVerified : user.supplierProfile?.isVerified;
                  return (
                    <tr key={user.id} className={!user.isActive ? "table-danger" : ""}>
                      <td>
                        <div className="fw-bold">{user.fullName}</div>
                        <div className="text-muted small">{user.email}</div>
                      </td>
                      <td>
                        <span className={`badge ${user.role === 'BUILDER' ? 'bg-primary' : 'bg-success'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>
                        {isVerified ? (
                          <span className="badge bg-success-subtle text-success border border-success">✓ Verified</span>
                        ) : (
                          <span className="badge bg-warning-subtle text-warning border border-warning">Pending</span>
                        )}
                        {!user.isActive && <span className="badge bg-danger ms-2">Suspended</span>}
                      </td>
                      <td>
                        <UserActions user={user} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CollapsibleSection>

        {/* MANAGE REVIEWS */}
        <CollapsibleSection title="Manage Reviews" defaultOpen={false}>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Author</th>
                  <th>Target</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reviews.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-4 text-muted">No reviews yet.</td></tr>
                ) : (
                  reviews.map((review) => (
                    <tr key={review.id}>
                      <td>{review.author.fullName}</td>
                      <td>{review.targetUser.fullName}</td>
                      <td className="text-warning fw-bold">★ {review.rating}</td>
                      <td className="text-muted small">{review.comment || "No comment"}</td>
                      <td>
                        <ReviewActions reviewId={review.id} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CollapsibleSection>

      </div>
    </div>
  );
}