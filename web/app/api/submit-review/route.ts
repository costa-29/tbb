import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET || "fallback_secret_for_development_only");

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("tbb_token")?.value;
    if (!token) return NextResponse.json({ error: "You must be logged in to leave a review." }, { status: 401 });

    const { payload } = await jwtVerify(token, secret);
    const authorId = payload.userId as string;

    const body = await req.json();
    const { targetUserId, rating, comment } = body;

    if (authorId === targetUserId) {
      return NextResponse.json({ error: "You cannot review yourself." }, { status: 400 });
    }

    await prisma.review.create({
      data: {
        authorId,
        targetUserId,
        rating,
        comment,
      }
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("Review error:", error.message);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}