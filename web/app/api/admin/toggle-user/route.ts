import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache"; // <-- ADDED

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("tbb_token")?.value;
    
    const session = await getSession(token);
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId, isActive } = await req.json();

    // Ensure we have a boolean
    const newStatus = Boolean(isActive);

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isActive: newStatus }
    });

    // Force the homepage and directories to update instantly
    revalidatePath("/");
    revalidatePath("/builders");
    revalidatePath("/suppliers");

    return NextResponse.json({ success: true, user: updatedUser }, { status: 200 });
  } catch (error: any) {
    console.error("SUSPEND ERROR:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}