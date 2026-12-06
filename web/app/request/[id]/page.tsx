import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { AcceptRequestButton } from "@/app/profile/UploadForms";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback_secret_for_development_only"
);

async function RequestData({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get("tbb_token")?.value;
  if (!token) redirect("/login");

  const { payload } = await jwtVerify(token, secret);
  const userId = payload.userId as string;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      client: true,
      builder: { select: { fullName: true } },
    },
  });

  if (!booking || booking.builderId !== userId) notFound();

  if (!booking.isViewed) {
    await prisma.booking.update({
      where: { id: booking.id },
      data: { isViewed: true },
    });
  }

  const isContract = booking.pricingType === "CONTRACT";
  const dailyTotal =
    !isContract && booking.estimatedDays && booking.agreedRate
      ? booking.estimatedDays * booking.agreedRate
      : null;

  const customerName = booking.guestName || booking.client?.fullName || "Client";
  const contactPhone = booking.guestPhone || booking.client?.phone || null;
  const contactEmail = booking.guestEmail || booking.client?.email || null;

  return (
    <div className="min-vh-100 bg-light py-5">
      <div className="container" style={{ maxWidth: "800px" }}>
        <Link href="/profile" className="text-decoration-none text-muted mb-3 d-block">
          ← Back to Dashboard
        </Link>

        <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
          <div className="bg-primary text-white p-4 d-flex justify-content-between align-items-center gap-2 flex-wrap">
            <div>
              <h3 className="fw-bold mb-1">Request from {customerName}</h3>
              <p className="mb-0 text-white-50">
                Received on {new Date(booking.createdAt).toLocaleString()}
              </p>
            </div>
            <span className="badge bg-light text-dark px-3 py-2 rounded-pill">
              {booking.status}
            </span>
          </div>

          <div className="card-body p-5 bg-white">
            {booking.confirmationSentAt ? (
              <div className="alert alert-success small mb-4">
                Message sent to email <strong>{contactEmail || "client"}</strong> on{" "}
                {new Date(booking.confirmationSentAt).toLocaleString()}
                {booking.emailMessageId ? ` (Message ID: ${booking.emailMessageId})` : ""}.
              </div>
            ) : booking.status === "CONFIRMED" ? (
              <div className="alert alert-warning small mb-4">
                Request is confirmed, but no confirmation email was recorded for{" "}
                <strong>{contactEmail || "this request"}</strong>. Check{" "}
                <code>RESEND_API_KEY</code>, <code>EMAIL_FROM</code>, and your server logs.
              </div>
            ) : null}

            <h5 className="fw-bold mb-3">Contact Information</h5>
            <div className="row mb-4">
              <div className="col-md-6">
                <p className="mb-1">
                  <strong>Name:</strong> {customerName}
                </p>
                <p className="mb-0">
                  <strong>Email:</strong> {contactEmail || "Not provided"}
                </p>
              </div>
              <div className="col-md-6">
                <p className="mb-1">
                  <strong>Phone:</strong> {contactPhone || "Not provided"}
                </p>
                <p className="mb-0">
                  <strong>Location:</strong> {booking.guestLocation || "Not provided"}
                </p>
              </div>
            </div>

            <hr />
            <h5 className="fw-bold mb-3">Pricing & Scope Breakdown</h5>
            <div className="bg-light border rounded p-3 mb-4">
              <div className="mb-2">
                <strong>Pricing Type:</strong>{" "}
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

              {isContract ? (
                <>
                  <p className="mb-1">
                    <strong>Quoted / Target Amount:</strong>{" "}
                    {typeof booking.quotedAmount === "number"
                      ? `TZS ${booking.quotedAmount.toLocaleString()}`
                      : "Not specified yet (enter quote below when accepting)"}
                  </p>
                  {booking.quoteNotes && (
                    <p className="mb-0 text-secondary">
                      <strong>Quote Notes:</strong> {booking.quoteNotes}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="mb-1">
                    <strong>Estimated Days:</strong>{" "}
                    {booking.estimatedDays
                      ? `${booking.estimatedDays} ${
                          booking.estimatedDays === 1 ? "day" : "days"
                        }`
                      : "Not specified"}
                  </p>
                  <p className="mb-1">
                    <strong>Daily Rate:</strong>{" "}
                    {typeof booking.agreedRate === "number" && booking.agreedRate > 0
                      ? `TZS ${booking.agreedRate.toLocaleString()} / day`
                      : "To be confirmed"}
                  </p>
                  {dailyTotal !== null && (
                    <p className="mb-0">
                      <strong>Estimated Total:</strong> TZS {dailyTotal.toLocaleString()}
                    </p>
                  )}
                </>
              )}
            </div>

            <hr />
            <h5 className="fw-bold mb-3">Project Message</h5>
            <div className="alert alert-light border mb-4">
              {booking.message || "No message provided."}
            </div>

            <h5 className="fw-bold mb-3">Reference Images</h5>
            {booking.referenceImages && booking.referenceImages.length > 0 ? (
              <div className="row g-3 mb-4">
                {booking.referenceImages.map((img, index) => (
                  <div className="col-md-4" key={index}>
                    <img
                      src={img}
                      className="img-fluid rounded shadow-sm border"
                      alt={`Reference ${index}`}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted mb-4">No reference images uploaded.</p>
            )}

            <hr className="my-4" />
            <div className="d-flex flex-column flex-md-row gap-3 align-items-stretch align-items-md-end">
              <div className="flex-grow-1">
                <AcceptRequestButton
                  bookingId={booking.id}
                  pricingType={booking.pricingType}
                  initialQuotedAmount={booking.quotedAmount}
                  initialQuoteNotes={booking.quoteNotes}
                />
              </div>

              <form action="/api/delete-booking" method="POST">
                <input type="hidden" name="bookingId" value={booking.id} />
                <button
                  type="submit"
                  className="btn btn-danger rounded-pill px-4 fw-bold"
                >
                  Delete Request
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RequestDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={<div className="container py-5 text-center">Loading request details...</div>}
    >
      <RequestData params={params} />
    </Suspense>
  );
}