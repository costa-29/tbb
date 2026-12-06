import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { sendBookingConfirmationEmail } from "@/lib/email";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback_secret_for_development_only"
);

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("tbb_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { payload } = await jwtVerify(token, secret);
    const userId = payload.userId as string;

    const formData = await req.formData();
    const bookingId = ((formData.get("bookingId") as string) || "").trim();

    if (!bookingId) {
      return NextResponse.json({ error: "No booking ID" }, { status: 400 });
    }

    // Fetch booking with client and builder details before deleting
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: {
        id: true,
        builderId: true,
        pricingType: true,
        quotedAmount: true,
        estimatedDays: true,
        startDate: true,
        guestName: true,
        guestEmail: true,
        client: { select: { fullName: true, email: true } },
        builder: { select: { fullName: true, phone: true } },
      },
    });

    if (!booking) {
      // If it's already gone, just redirect to profile
      return NextResponse.redirect(new URL("/profile", req.url), 303);
    }

    if (booking.builderId !== userId) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const recipientEmail =
      (booking.guestEmail || booking.client?.email || "").trim() || null;
    const customerName =
      booking.guestName || booking.client?.fullName || "Customer";
    const builderName = booking.builder?.fullName || "Builder";
    const builderPhone = booking.builder?.phone || null;

    if (recipientEmail) {
      const serviceType =
        booking.pricingType === "CONTRACT"
          ? `Contract Builder Booking (${builderName})${
              typeof booking.quotedAmount === "number"
                ? ` — Quote: TZS ${booking.quotedAmount.toLocaleString()}`
                : ""
            }`
          : `Daily Builder Booking (${builderName})${
              booking.estimatedDays
                ? ` — ${booking.estimatedDays} day(s)`
                : ""
            }`;

      const scheduledDate = booking.startDate
        ? new Date(booking.startDate).toLocaleDateString()
        : "To be confirmed";

      const emailResult = await sendBookingConfirmationEmail({
        to: recipientEmail,
        clientName: customerName,
        bookingId: booking.id,
        serviceType,
        scheduledDate,
        status: "REJECTED",
        builderName,
        builderPhone,
      });

      if (!emailResult.success) {
        const emailReason =
          typeof emailResult.error === "string"
            ? emailResult.error
            : emailResult.error?.message ?? "Email delivery failed";
        console.error("Booking rejection email not sent:", {
          bookingId: booking.id,
          recipientEmail,
          emailReason,
        });
      }
    }

    // Delete booking after attempting rejection email
    await prisma.booking.delete({ where: { id: bookingId } });

    // Redirect back to profile
    return NextResponse.redirect(new URL("/profile", req.url), 303);
  } catch (error: any) {
    console.error("DELETE ERROR:", error.message);
    return NextResponse.json(
      { error: error.message || "Failed to delete" },
      { status: 500 }
    );
  }
}