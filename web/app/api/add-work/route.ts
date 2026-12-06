import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const secret = new TextEncoder().encode(process.env.JWT_SECRET || "fallback_secret_for_development_only");

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("tbb_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { payload } = await jwtVerify(token, secret);
    const userId = payload.userId as string;
    const role = payload.role as string;

    if (role !== "BUILDER") {
      return NextResponse.json({ error: "Only builders can add work" }, { status: 403 });
    }

    const formData = await req.formData();
    const title = formData.get("title") as string;
    const imageFile = formData.get("image") as File;

    if (!imageFile || imageFile.size === 0) {
       return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }

    const bytes = await imageFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `${Date.now()}-${imageFile.name.replace(/\s/g, '-')}`;
    const dir = path.join(process.cwd(), "public/uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), buffer);
    const imageUrl = `/uploads/${filename}`;

    await prisma.builderWork.create({
      data: {
        builderId: userId,
        title,
        imageUrl
      }
    });

    // MUST BE JSON, NOT REDIRECT
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("Add work error:", error);
    return NextResponse.json({ error: "Failed to add work" }, { status: 500 });
  }
}