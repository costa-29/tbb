import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import BookingForm from "./BookingForm";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback_secret_for_development_only"
);

async function resolveBookingClientId(token: string | undefined): Promise<string> {
  if (token) {
    try {
      const { payload } = await jwtVerify(token, secret);
      if (typeof payload.userId === "string" && payload.userId.trim()) {
        return payload.userId;
      }
    } catch {
      // Invalid or expired token: continue as guest customer
    }
  }

  const guestUser = await prisma.user.upsert({
    where: { email: "guest@trustbongobuilders.co.tz" },
    update: {},
    create: {
      fullName: "Guest Customer",
      email: "guest@trustbongobuilders.co.tz",
      passwordHash: "GUEST_ACCOUNT_NO_LOGIN",
      role: "CLIENT",
    },
    select: { id: true },
  });

  return guestUser.id;
}

export default async function BookBuilder({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get("tbb_token")?.value;
  const clientId = await resolveBookingClientId(token);

  const builder = await prisma.user.findUnique({
    where: { id: resolvedParams.id, role: "BUILDER" },
    include: { builderProfile: true },
  });

  if (!builder) notFound();

  const profile = builder.builderProfile;

  return (
    <div className="min-vh-100 bg-light py-5">
      <div className="container" style={{ maxWidth: "650px" }}>
        <Link
          href={`/builder/${builder.id}`}
          className="text-decoration-none text-muted mb-3 d-block"
        >
          ← Back to Profile
        </Link>

        <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
          <div className="bg-primary text-white p-4 text-center">
            <h3 className="fw-bold mb-1">Book {builder.fullName}</h3>
            <p className="mb-0 text-white-50">Send a request for your project</p>
          </div>

          <div className="card-body p-5 bg-white">
            <BookingForm
              builderId={builder.id}
              clientId={clientId}
              builderPricing={{
                pricingModel: profile?.pricingModel,
                dayRate: profile?.dayRate,
                minContractRate: profile?.minContractRate,
                contractTerms: profile?.contractTerms,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}