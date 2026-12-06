export const instant = false; // <-- THIS FIXES THE ERROR

import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import ReviewForm from "./ReviewForm";

const secret = new TextEncoder().encode(process.env.JWT_SECRET || "fallback_secret_for_development_only");

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get("tbb_token")?.value;
  if (!token) redirect("/login");

  const { payload } = await jwtVerify(token, secret);
  const currentUserId = payload.userId as string;

  const targetUser = await prisma.user.findUnique({
    where: { id: resolvedParams.id },
    include: { builderProfile: true, supplierProfile: true }
  });

  if (!targetUser) notFound();

  const displayName = targetUser.supplierProfile?.companyName || targetUser.fullName;

  return (
    <div className="min-vh-100 bg-light py-5">
      <div className="container" style={{ maxWidth: '600px' }}>
        <Link href={`/${targetUser.role.toLowerCase()}/${targetUser.id}`} className="text-decoration-none text-muted mb-3 d-block">
          ← Back to Profile
        </Link>
        
        <div className="card shadow-sm border-0 rounded-4 overflow-hidden">
          <div className="bg-primary text-white p-4 text-center">
            <h3 className="fw-bold mb-1">Leave a Review</h3>
            <p className="mb-0 text-white-50">How was your experience with {displayName}?</p>
          </div>

          <div className="card-body p-5 bg-white">
            <ReviewForm targetUserId={targetUser.id} />
          </div>
        </div>
      </div>
    </div>
  );
}