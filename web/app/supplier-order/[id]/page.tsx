import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import UpdateOrderStatus from "./UpdateOrderStatus"; // <-- Import the new component

const secret = new TextEncoder().encode(process.env.JWT_SECRET || "fallback_secret_for_development_only");

export default async function SupplierOrderDetails({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get("tbb_token")?.value;
  if (!token) redirect("/login");

  const { payload } = await jwtVerify(token, secret);
  const userId = payload.userId as string;

  const order = await prisma.materialOrder.findUnique({
    where: { id: resolvedParams.id },
    include: { client: true }
  });

  if (!order || order.supplierId !== userId) notFound();

  const items = order.items as any[];
  const clientName = order.clientName || (order.client ? order.client.fullName : "Guest Customer");

  return (
    <div className="min-vh-100 bg-light py-5">
      <div className="container" style={{ maxWidth: '800px' }}>
        <Link href="/profile" className="text-decoration-none text-muted mb-3 d-block">← Back to Dashboard</Link>
        
        <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
          <div className="bg-success text-white p-4">
            <h3 className="fw-bold mb-1">Order from {clientName}</h3>
            <p className="mb-0 text-white-50">Received on {new Date(order.createdAt).toLocaleString()}</p>
          </div>

          <div className="card-body p-5 bg-white">
            <h5 className="fw-bold mb-3">Client Contact</h5>
            <div className="row mb-4">
              <div className="col-md-6">
                <p className="mb-1"><strong>Name:</strong> {clientName}</p>
                <p className="mb-0"><strong>Email:</strong> {order.client ? order.client.email : "Not provided"}</p>
              </div>
              <div className="col-md-6">
                <p className="mb-1"><strong>Phone:</strong> {order.clientPhone || "Not provided"}</p>
                <p className="mb-0"><strong>Delivery Address:</strong> {order.deliveryAddress || "Not provided"}</p>
              </div>
            </div>

            <hr />

            <h5 className="fw-bold mb-3">Ordered Items</h5>
            <ul className="list-group mb-4">
              {items.map((item: any, index: number) => (
                <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                  <span>{item.name} x {item.quantity}</span>
                  <span className="fw-bold">TZS {(item.price * item.quantity).toLocaleString()}</span>
                </li>
              ))}
            </ul>

            <div className="alert alert-success d-flex justify-content-between align-items-center">
              <strong>Total Amount:</strong>
              <h4 className="mb-0 fw-bold">TZS {order.totalAmount.toLocaleString()}</h4>
            </div>

            {/* THE CONFIRM BUTTON COMPONENT */}
            <UpdateOrderStatus orderId={order.id} currentStatus={order.status} />

          </div>
        </div>
      </div>
    </div>
  );
}