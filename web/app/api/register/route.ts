import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    // Use formData, NOT req.json()
    const formData = await req.formData();

    const fullName = String(formData.get("fullName") || "");
    const email = String(formData.get("email") || "").toLowerCase().trim();
    const password = String(formData.get("password") || "");
    const phone = String(formData.get("phone") || "");
    const role = String(formData.get("role") || "BUILDER") as "BUILDER" | "SUPPLIER";

    if (!fullName || !email || !password || !phone) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    let nationalIdUrl = null;

    // Handle the File Upload
    const file = formData.get("nationalId") as File | null;
    if (file && file.size > 0) {
      if (!file.type.startsWith("image/")) {
        return NextResponse.json({ error: "National ID must be an image" }, { status: 400 });
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      // Save to private folder (not public)
      const uploadDir = path.join(process.cwd(), "private-uploads/ids");
      await mkdir(uploadDir, { recursive: true });
      
      const filename = `${Date.now()}-${file.name.replace(/\s/g, "-")}`;
      const filepath = path.join(uploadDir, filename);
      
      await writeFile(filepath, buffer);
      nationalIdUrl = filename;
    } else {
      return NextResponse.json({ error: "National ID is required" }, { status: 400 });
    }

    // Create the User
    if (role === "BUILDER") {
      await prisma.user.create({
        data: {
          fullName, email, passwordHash, phone, role,
          builderProfile: {
            create: {
              specialties: [],
              serviceAreas: [],
              nationalIdUrl: nationalIdUrl,
              isVerified: false,
            },
          },
        },
      });
    } else if (role === "SUPPLIER") {
      await prisma.user.create({
        data: {
          fullName, email, passwordHash, phone, role,
          supplierProfile: {
            create: {
              companyName: fullName, // Defaults to their name
              materialsSupplied: [],
              deliveryAreas: [],
              nationalIdUrl: nationalIdUrl,
              isVerified: false,
            },
          },
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Registration error:", error.message);
    return NextResponse.json({ error: error.message || "Failed to create user" }, { status: 500 });
  }
}