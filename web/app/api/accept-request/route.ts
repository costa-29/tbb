import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendBookingConfirmationEmail } from "@/lib/email";

function parseNonNegativeInt(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number.parseInt(trimmed, 10);
  if (Number.isNaN(parsed) || parsed < 0) return null;
  return parsed;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const bookingId = ((formData.get("bookingId") as string) || "").trim();

    if (!bookingId) {
      return NextResponse.json({ error: "Missing bookingId" }, { status: 400 });
    }

    const existing = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: {
        id: true,
        pricingType: true,
        quotedAmount: true,
        guestName: true,
        guestEmail: true,
        client: { select: { fullName: true, email: true } },
        builder: { select: { fullName: true, phone: true } },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const hasQuotedAmountField = formData.has("quotedAmount");
    const hasQuoteNotesField = formData.has("quoteNotes");

    const parsedQuote = hasQuotedAmountField
      ? parseNonNegativeInt(formData.get("quotedAmount"))
      : undefined;

    const rawNotes = hasQuoteNotesField
      ? ((formData.get("quoteNotes") as string) || "").trim()
      : undefined;

    const updateData: {
      status: "CONFIRMED";
      quotedAmount?: number | null;
      agreedRate?: number;
      quoteNotes?: string | null;
    } = {
      status: "CONFIRMED",
    };

    if (hasQuotedAmountField && parsedQuote !== undefined) {
      updateData.quotedAmount = parsedQuote;
      if (existing.pricingType === "CONTRACT" && parsedQuote !== null) {
        updateData.agreedRate = parsedQuote;
      }
    } else if (
      existing.pricingType === "CONTRACT" &&
      typeof existing.quotedAmount === "number"
    ) {
      updateData.agreedRate = existing.quotedAmount;
    }

    if (hasQuoteNotesField && rawNotes !== undefined) {
      updateData.quoteNotes = rawNotes.length > 0 ? rawNotes : null;
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: updateData,
    });

    const recipientEmail =
      (existing.guestEmail || existing.client?.email || "").trim() || null;
    const customerName =
      existing.guestName || existing.client?.fullName || "Customer";
    const builderName = existing.builder?.fullName || "Builder";
    const builderPhone = existing.builder?.phone || null;

    let emailSent = false;
    let emailMessageId: string | null = null;
    let emailReason: string | null = null;

    if (recipientEmail) {
      const serviceType =
        updatedBooking.pricingType === "CONTRACT"
          ? `Contract Builder Booking (${builderName})${
              typeof updatedBooking.quotedAmount === "number"
                ? ` — Quote: TZS ${updatedBooking.quotedAmount.toLocaleString()}`
                : ""
            }`
          : `Daily Builder Booking (${builderName})${
              updatedBooking.estimatedDays
                ? ` — ${updatedBooking.estimatedDays} day(s)`
                : ""
            }`;

      const scheduledDate = updatedBooking.startDate
        ? new Date(updatedBooking.startDate).toLocaleDateString()
        : "To be confirmed";

      const emailResult = await sendBookingConfirmationEmail({
        to: recipientEmail,
        clientName: customerName,
        bookingId: updatedBooking.id,
        serviceType,
        scheduledDate,
        status: "CONFIRMED",
        builderName,
        builderPhone,
      });

      emailSent = Boolean(emailResult.success);
      emailMessageId = emailResult.data?.id ?? null;

      if (emailResult.success && emailResult.data?.id) {
        await prisma.booking.update({
          where: { id: updatedBooking.id },
          data: {
            confirmationSentAt: new Date(),
            emailMessageId: emailResult.data.id,
          },
        });
      } else if (!emailResult.success) {
        emailReason =
          typeof emailResult.error === "string"
            ? emailResult.error
            : emailResult.error?.message ?? "Email delivery failed";
        console.error("Booking confirmation email not sent:", {
          bookingId: updatedBooking.id,
          recipientEmail,
          emailReason,
        });
      }
    } else {
      emailReason = "No recipient email address available";
    }

    return NextResponse.json(
      {
        success: true,
        emailSent,
        emailMessageId,
        emailReason,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Accept request error:", error);
    return NextResponse.json(
      { error: "Failed to accept request" },
      { status: 500 }
    );
  }
}