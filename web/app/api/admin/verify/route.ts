import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("tbb_token")?.value;
    
    const session = await getSession(token);
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Only admins can verify users" }, { status: 403 });
    }

    const { userId, role } = await req.json();

    if (role === "BUILDER") {
      await prisma.builderProfile.update({
        where: { userId },
        data: { isVerified: true }
      });
    } else if (role === "SUPPLIER") {
      await prisma.supplierProfile.update({
        where: { userId },
        data: { isVerified: true }
      });
    }

    // Force the homepage and directories to update instantly
    revalidatePath("/");
    revalidatePath("/builders");
    revalidatePath("/suppliers");

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("Verify error:", error.message);
    return NextResponse.json({ error: "Failed to verify user" }, { status: 500 });
  }
}