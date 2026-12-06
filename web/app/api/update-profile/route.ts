import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const secret = new TextEncoder().encode(process.env.JWT_SECRET || "fallback_secret_for_development_only");

const VALID_PRICING_MODELS = ["DAILY", "CONTRACT", "BOTH"] as const;
type PricingModelValue = (typeof VALID_PRICING_MODELS)[number];

function parseOptionalInt(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("tbb_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { payload } = await jwtVerify(token, secret);
    const userId = payload.userId as string;
    const role = payload.role as string;

    const formData = await req.formData();

    // Helper function to save files locally to public/uploads
    const saveFile = async (file: File) => {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const filename = `${Date.now()}-${file.name.replace(/\s/g, '-')}`;
      const dir = path.join(process.cwd(), "public/uploads");
      
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, filename), buffer);
      return `/uploads/${filename}`;
    };

    if (role === "BUILDER") {
      const specialties = ((formData.get("specialties") as string) || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const serviceAreas = ((formData.get("serviceAreas") as string) || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const yearsExperience = parseOptionalInt(formData.get("yearsExperience")) ?? 0;

      const rawPricingModel = ((formData.get("pricingModel") as string) || "DAILY").toUpperCase();
      const pricingModel: PricingModelValue = VALID_PRICING_MODELS.includes(
        rawPricingModel as PricingModelValue
      )
        ? (rawPricingModel as PricingModelValue)
        : "DAILY";

      const showsDaily = pricingModel === "DAILY" || pricingModel === "BOTH";
      const showsContract = pricingModel === "CONTRACT" || pricingModel === "BOTH";

      const dayRate = showsDaily ? parseOptionalInt(formData.get("dayRate")) : null;
      const minContractRate = showsContract ? parseOptionalInt(formData.get("minContractRate")) : null;
      const rawTerms = (formData.get("contractTerms") as string | null)?.trim() || "";
      const contractTerms = showsContract && rawTerms ? rawTerms : null;

      const profileImageFile = formData.get("profileImage") as File;
      const portfolioFiles = formData.getAll("portfolioImages") as File[];

      let profileImage = undefined;
      if (profileImageFile && profileImageFile.size > 0) {
        profileImage = await saveFile(profileImageFile);
      }

      let portfolioImages: string[] = [];
      for (const file of portfolioFiles) {
        if (file.size > 0) {
          const url = await saveFile(file);
          portfolioImages.push(url);
        }
      }

      await prisma.builderProfile.upsert({
        where: { userId },
        update: {
          specialties,
          serviceAreas,
          yearsExperience,
          pricingModel,
          dayRate,
          minContractRate,
          contractTerms,
          ...(profileImage && { profileImage }),
          ...(portfolioImages.length > 0 && { portfolioImages }),
        },
        create: {
          userId,
          specialties,
          serviceAreas,
          yearsExperience,
          pricingModel,
          dayRate,
          minContractRate,
          contractTerms,
          profileImage: profileImage || null,
          portfolioImages,
        },
      });
    } else if (role === "SUPPLIER") {
      // Read the fields that match the new Supplier Form
      const companyName = formData.get("companyName") as string;
      const businessLocation = formData.get("businessLocation") as string;
      const deliveryAreas = (formData.get("deliveryAreas") as string).split(',').map(s => s.trim());
      const deliveryPolicy = formData.get("deliveryPolicy") as string;
      
      const materialImageFile = formData.get("materialImage") as File;
      let coverImage = undefined;
      if (materialImageFile && materialImageFile.size > 0) {
        coverImage = await saveFile(materialImageFile);
      }

      await prisma.supplierProfile.upsert({
        where: { userId },
        update: { 
          companyName, businessLocation, deliveryAreas, deliveryPolicy,
          ...(coverImage && { coverImage })
        },
        create: { 
          userId, companyName, businessLocation, deliveryAreas, deliveryPolicy,
          coverImage: coverImage || null
        }
      });
    }

    return NextResponse.json({ message: "Success" }, { status: 200 });
  } catch (error: any) {
    console.error("DASHBOARD UPDATE ERROR:", error.message || error);
    return NextResponse.json({ 
      error: "Failed to update profile", 
      details: error.message || "Unknown error" 
    }, { status: 500 });
  }
}