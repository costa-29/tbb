import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { supplierId, items, totalAmount, clientPhone, deliveryAddress, clientName } = body;

    const order = await prisma.materialOrder.create({
      data: {
        supplierId,
        items,
        totalAmount,
        clientPhone,
        clientName,
        deliveryAddress: deliveryAddress || "Pending",
        status: "PENDING",
      }
    });

    return NextResponse.json({ success: true, reference: order.reference }, { status: 200 });
  } catch (error: any) {
    console.error("Order error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}