import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  
  try {
    const supplier = await prisma.user.findUnique({
      where: { id: resolvedParams.id, role: 'SUPPLIER' },
      include: { 
        supplierProfile: true,
        supplierMaterials: true 
      }
    });

    if (!supplier) {
      return NextResponse.json({ error: "Supplier not found" }, { status: 404 });
    }

    return NextResponse.json(supplier);
  } catch (error) {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}