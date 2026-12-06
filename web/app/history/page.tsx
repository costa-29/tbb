import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { redirect } from "next/navigation";
import Link from "next/link";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback_secret_for_development_only"
);

export default async function HistoryPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("tbb_token")?.value;
  if (!token) redirect("/login");

  const { payload } = await jwtVerify(token, secret);
  const userId = payload.userId as string;

  const bookings = await prisma.booking.findMany({
    where: {
      builderId: userId,
      OR: [{ isViewed: true }, { status: { not: "PENDING" } }],
    },
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-vh-100 bg-light py-5">
      <div className="container" style={{ maxWidth: "800px" }}>
        <Link href="/profile" className="text-decoration-none text-muted mb-3 d-block">
          ← Back to Dashboard
        </Link>

        <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
          <div className="bg-primary text-white p-4">
            <h3 className="fw-bold mb-1">Request History</h3>
            <p className="mb-0 text-white-50">All previous and accepted requests</p>
          </div>
          <div className="card-body p-4 bg-white">
            {bookings.length === 0 ? (
              <p className="text-muted">You haven&apos;t viewed or accepted any requests yet.</p>
            ) : (
              bookings.map((req) => {
                const isContract = req.pricingType === "CONTRACT";
                const dailyTotal =
                  !isContract && req.estimatedDays && req.agreedRate
                    ? req.estimatedDays * req.agreedRate
                    : null;
                const customerName = req.guestName || req.client.fullName;
                const customerPhone = req.guestPhone || req.client.phone;

                return (
                  <div key={req.id} className="border rounded p-3 mb-3 bg-light shadow-sm">
                    <div className="d-flex justify-content-between align-items-center mb-1 gap-2 flex-wrap">
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <p className="fw-bold mb-0 text-dark">{customerName}</p>
                        <span
                          className={`badge ${
                            isContract
                              ? "bg-info-subtle text-info-emphasis"
                              : "bg-primary-subtle text-primary-emphasis"
                          }`}
                        >
                          {isContract ? "Contract / Quote" : "Daily Rate"}
                        </span>
                      </div>
                      <span
                        className={`badge ${
                          req.status === "CONFIRMED" ? "bg-success" : "bg-secondary"
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    <p className="text-muted small mb-2" style={{ fontSize: "0.75rem" }}>
                      Received: {new Date(req.createdAt).toLocaleString()}
                      {customerPhone ? ` • ${customerPhone}` : ""}
                      {req.guestLocation ? ` • ${req.guestLocation}` : ""}
                    </p>

                    <div className="bg-white border rounded p-2 mb-2 small">
                      {isContract ? (
                        <>
                          <div>
                            <strong>Quoted Amount:</strong>{" "}
                            {typeof req.quotedAmount === "number"
                              ? `TZS ${req.quotedAmount.toLocaleString()}`
                              : "Quote pending / to be confirmed"}
                          </div>
                          {req.quoteNotes && (
                            <div className="text-secondary mt-1">
                              <strong>Quote Notes:</strong> {req.quoteNotes}
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <div>
                            <strong>Estimated Duration:</strong>{" "}
                            {req.estimatedDays
                              ? `${req.estimatedDays} ${req.estimatedDays === 1 ? "day" : "days"}`
                              : "Not specified"}
                            {typeof req.agreedRate === "number" && req.agreedRate > 0 && (
                              <span className="text-muted">
                                {" "}
                                (Rate: TZS {req.agreedRate.toLocaleString()} / day)
                              </span>
                            )}
                          </div>
                          {dailyTotal !== null && (
                            <div className="mt-1">
                              <strong>Estimated Total:</strong> TZS {dailyTotal.toLocaleString()}
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    <Link
                      href={`/request/${req.id}`}
                      className="btn btn-sm btn-outline-dark w-100 rounded-pill fw-bold mt-2"
                    >
                      View Details
                    </Link>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}