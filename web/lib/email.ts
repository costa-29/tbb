import nodemailer from "nodemailer";

export interface BookingConfirmationParams {
  to: string;
  clientName: string;
  bookingId: string | number;
  serviceType: string;
  scheduledDate: string;
  status?: string;
  builderName?: string | null;
  builderPhone?: string | null;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createSmtpTransport() {
  const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const port = Number.parseInt(process.env.SMTP_PORT || "587", 10) || 587;
  const secure =
    process.env.SMTP_SECURE === "true" || port === 465 ? true : false;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (!user || !pass) {
    return {
      transporter: null,
      error: "Missing SMTP_USER or SMTP_PASS in environment variables.",
    };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  });

  return { transporter, error: null };
}

export async function sendBookingConfirmationEmail({
  to,
  clientName,
  bookingId,
  serviceType,
  scheduledDate,
  status = "CONFIRMED",
  builderName,
  builderPhone,
}: BookingConfirmationParams) {
  const { transporter, error: configError } = createSmtpTransport();

  if (!transporter) {
    console.error("Failed to send booking confirmation email:", {
      to: to.trim(),
      status: (status || "CONFIRMED").trim().toUpperCase(),
      error: configError,
    });
    return { success: false, error: configError || "SMTP configuration error" };
  }

  const fromAddress = (
    process.env.EMAIL_FROM ||
    `Trust Bongo Builders <${process.env.SMTP_USER?.trim()}>`
  ).trim();
  const recipient = to.trim();
  const normalizedStatus = status.trim().toUpperCase() || "CONFIRMED";

  const cleanBuilderName = (builderName || "").trim();
  const cleanBuilderPhone = (builderPhone || "").trim();

  const negotiationMessage = cleanBuilderPhone
    ? cleanBuilderName
      ? `Contact builder ${cleanBuilderName} (${cleanBuilderPhone}) for negotiation.`
      : `Contact builder ${cleanBuilderPhone} for negotiation.`
    : cleanBuilderName
      ? `Contact builder ${cleanBuilderName} for negotiation.`
      : "Contact Trust Bongo Builders for negotiation.";

  const actionMessage =
    normalizedStatus === "PENDING"
      ? cleanBuilderName
        ? `Please wait for confirmation from the contractor/builder (${cleanBuilderName}).`
        : "Please wait for confirmation from the contractor/builder."
      : negotiationMessage;

  const statusSummary =
    normalizedStatus === "REJECTED"
      ? "Your booking request has been reviewed and is currently marked as <strong>REJECTED</strong>."
      : normalizedStatus === "PENDING"
        ? "Your booking request has been received and is currently marked as <strong>PENDING</strong>."
        : `Your booking request has been received and is currently marked as <strong>${escapeHtml(normalizedStatus)}</strong>.`;

  const textBody = [
    "Trust Bongo Builders",
    `Hello ${clientName},`,
    normalizedStatus === "REJECTED"
      ? "Your booking request has been reviewed and is currently marked as REJECTED."
      : normalizedStatus === "PENDING"
        ? "Your booking request has been received and is currently marked as PENDING."
        : `Your booking request has been received and is currently marked as ${normalizedStatus}.`,
    `Reference ID: #${bookingId}`,
    `Service: ${serviceType}`,
    `Scheduled Date: ${scheduledDate}`,
    `Status: ${normalizedStatus}`,
    actionMessage,
    "If you need to update or cancel this booking, reply directly to this email or quote your reference ID.",
  ].join("\n\n");

  try {
    const info = await transporter.sendMail({
      from: fromAddress,
      to: recipient,
      subject: `Booking ${normalizedStatus} – Reference #${bookingId}`,
      text: textBody,
      html: `
        <div style="font-family: Arial, sans-serif; color: #111111; background-color: #ffffff; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e5e5e5;">
          <h2 style="margin: 0 0 16px; font-size: 20px; border-bottom: 1px solid #111111; padding-bottom: 12px;">
            Trust Bongo Builders
          </h2>
          <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.5;">
            Hello ${escapeHtml(clientName)},
          </p>
          <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.5;">
            ${statusSummary}
          </p>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
            <tr>
              <td style="padding: 8px; border: 1px solid #d4d4d4; font-weight: bold; width: 40%;">Reference ID</td>
              <td style="padding: 8px; border: 1px solid #d4d4d4;">#${escapeHtml(String(bookingId))}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #d4d4d4; font-weight: bold;">Service</td>
              <td style="padding: 8px; border: 1px solid #d4d4d4;">${escapeHtml(serviceType)}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #d4d4d4; font-weight: bold;">Scheduled Date</td>
              <td style="padding: 8px; border: 1px solid #d4d4d4;">${escapeHtml(scheduledDate)}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #d4d4d4; font-weight: bold;">Status</td>
              <td style="padding: 8px; border: 1px solid #d4d4d4;">${escapeHtml(normalizedStatus)}</td>
            </tr>
          </table>
          <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.5; font-weight: bold;">
            ${escapeHtml(actionMessage)}
          </p>
          <p style="margin: 0; font-size: 13px; color: #555555;">
            If you need to update or cancel this booking, reply directly to this email or quote your reference ID.
          </p>
        </div>
      `,
    });

    return {
      success: true,
      data: {
        id: info.messageId || `smtp-${Date.now()}`,
      },
    };
  } catch (error: any) {
    console.error("Failed to send booking confirmation email:", {
      to: recipient,
      from: fromAddress,
      status: normalizedStatus,
      error: error?.message || error,
    });
    return {
      success: false,
      error: error?.message || "SMTP send failed",
    };
  }
}