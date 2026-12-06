import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendBookingConfirmationEmail } from "@/lib/email";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback_secret_for_development_only"
);

const VALID_PRICING_TYPES = ["DAILY", "CONTRACT"] as const;
type PricingTypeValue = (typeof VALID_PRICING_TYPES)[number];

function parsePositiveInt(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number.parseInt(trimmed, 10);
  if (Number.isNaN(parsed) || parsed < 1) return null;
  return parsed;
}

function parseNonNegativeInt(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number.parseInt(trimmed, 10);
  if (Number.isNaN(parsed) || parsed < 0) return null;
  return parsed;
}

interface ResolvedClient {
  id: string;
  email: string | null;
  fullName: string | null;
  isGuest: boolean;
}

async function resolveClient(token: string | undefined): Promise<ResolvedClient> {
  if (token) {
    try {
      const { payload } = await jwtVerify(token, secret);
      if (typeof payload.userId === "string" && payload.userId.trim()) {
        const user = await prisma.user.findUnique({
          where: { id: payload.userId },
          select: { id: true, email: true, fullName: true },
        });
        if (user) {
          return {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            isGuest: false,
          };
        }
      }
    } catch {
      // Invalid or expired token: fall back to guest client record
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
    select: { id: true, email: true, fullName: true },
  });

  return {
    id: guestUser.id,
    email: guestUser.email,
    fullName: guestUser.fullName,
    isGuest: true,
  };
}

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("tbb_token")?.value;
    const client = await resolveClient(token);

    const formData = await req.formData();
    const builderId = ((formData.get("builderId") as string) || "").trim();
    const message = ((formData.get("message") as string) || "").trim();
    const guestName = ((formData.get("guestName") as string) || "").trim();
    const guestEmail = ((formData.get("guestEmail") as string) || "").trim();
    const guestPhone = ((formData.get("guestPhone") as string) || "").trim();
    const guestLocation = ((formData.get("guestLocation") as string) || "").trim();
    const rawQuoteNotes = ((formData.get("quoteNotes") as string) || "").trim();
    const quoteNotes = rawQuoteNotes.length > 0 ? rawQuoteNotes : null;

    if (!builderId) {
      return NextResponse.redirect(new URL("/", req.url), 303);
    }

    const [builderProfile, builderUser] = await Promise.all([
      prisma.builderProfile.findUnique({
        where: { userId: builderId },
        select: {
          pricingModel: true,
          dayRate: true,
          minContractRate: true,
        },
      }),
      prisma.user.findUnique({
        where: { id: builderId },
        select: { fullName: true },
      }),
    ]);

    const requestedType = ((formData.get("pricingType") as string) || "").toUpperCase();
    let pricingType: PricingTypeValue = VALID_PRICING_TYPES.includes(
      requestedType as PricingTypeValue
    )
      ? (requestedType as PricingTypeValue)
      : "DAILY";

    // Enforce builder's supported pricing model if known
    if (builderProfile?.pricingModel === "DAILY") {
      pricingType = "DAILY";
    } else if (builderProfile?.pricingModel === "CONTRACT") {
      pricingType = "CONTRACT";
    }

    const rawEstimatedDays = parsePositiveInt(formData.get("estimatedDays"));
    const rawQuotedAmount = parseNonNegativeInt(formData.get("quotedAmount"));
    const rawAgreedRate = parseNonNegativeInt(formData.get("agreedRate"));

    const estimatedDays = pricingType === "DAILY" ? rawEstimatedDays : null;

    const minContract =
      typeof builderProfile?.minContractRate === "number" && builderProfile.minContractRate >= 0
        ? builderProfile.minContractRate
        : null;

    const proposedQuote =
      pricingType === "CONTRACT"
        ? rawQuotedAmount ?? minContract
        : null;

    const dayRate =
      typeof builderProfile?.dayRate === "number" && builderProfile.dayRate >= 0
        ? builderProfile.dayRate
        : null;

    const agreedRate =
      pricingType === "DAILY"
        ? dayRate ?? rawAgreedRate ?? 0
        : proposedQuote ?? 0;

    const imageFiles = formData.getAll("referenceImages") as File[];
    const uploadedImages: string[] = [];

    if (imageFiles && imageFiles.length > 0) {
      const dir = path.join(process.cwd(), "public/uploads");
      await mkdir(dir, { recursive: true });

      for (const file of imageFiles) {
        if (file && file.size > 0) {
          const bytes = await file.arrayBuffer();
          const buffer = Buffer.from(bytes);
          const filename = `img-${Date.now()}-${Math.floor(Math.random() * 10000)}.jpg`;
          await writeFile(path.join(dir, filename), buffer);
          uploadedImages.push(`/uploads/${filename}`);
        }
      }
    }

    const createdBooking = await prisma.booking.create({
      data: {
        clientId: client.id,
        builderId,
        pricingType,
        estimatedDays,
        quotedAmount: proposedQuote,
        quoteNotes,
        agreedRate,
        message,
        guestName: guestName || null,
        guestEmail: guestEmail || null,
        guestPhone: guestPhone || null,
        guestLocation: guestLocation || null,
        referenceImages: uploadedImages,
        status: "PENDING",
      },
      select: {
        id: true,
        status: true,
        pricingType: true,
        startDate: true,
        guestName: true,
        guestEmail: true,
      },
    });

    const recipientEmail =
      createdBooking.guestEmail || (!client.isGuest ? client.email : null);
    const recipientName =
      createdBooking.guestName || (!client.isGuest ? client.fullName : null) || "Client";
    const builderName = builderUser?.fullName || null;

    if (recipientEmail) {
      const emailResult = await sendBookingConfirmationEmail({
        to: recipientEmail,
        clientName: recipientName,
        bookingId: createdBooking.id,
        serviceType:
          createdBooking.pricingType === "DAILY"
            ? "Daily Builder Booking"
            : "Contract Builder Booking",
        scheduledDate: createdBooking.startDate
          ? new Date(createdBooking.startDate).toLocaleDateString()
          : "To be confirmed",
        status: String(createdBooking.status),
        builderName,
      });

      if (emailResult.success && emailResult.data?.id) {
        await prisma.booking.update({
          where: { id: createdBooking.id },
          data: {
            confirmationSentAt: new Date(),
            emailMessageId: emailResult.data.id,
          },
        });
      }
    }

    return NextResponse.redirect(new URL("/?booked=1", req.url), 303);
  } catch (error: any) {
    console.error("Booking API Error:", error.message);
    return NextResponse.redirect(new URL("/", req.url), 303);
  }
}