"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UpdateOrderStatus({ orderId, currentStatus }: { orderId: string, currentStatus: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (newStatus: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/update-order-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });

      if (res.ok) {
        router.refresh();
      } else {
        alert("Failed to update status.");
      }
    } catch (error) {
      alert("Network error.");
    } finally {
      setLoading(false);
    }
  };

  if (currentStatus === "CONFIRMED") {
    return (
      <div className="alert alert-success text-center fw-bold mt-4">
        ✅ This order has been Confirmed. The customer can now see this on their tracking page.
      </div>
    );
  }

  return (
    <div className="mt-4 p-4 border rounded bg-light text-center">
      <h5 className="fw-bold mb-3">Manage Order</h5>
      <div className="d-flex justify-content-center gap-3">
        <button 
          onClick={() => handleUpdate("CONFIRMED")} 
          className="btn btn-success fw-bold px-4 py-2"
          disabled={loading}
        >
          {loading ? "Confirming..." : "Confirm Order"}
        </button>
        
        <button 
          onClick={() => handleUpdate("CANCELLED")} 
          className="btn btn-outline-danger fw-bold px-4 py-2"
          disabled={loading}
        >
          Cancel Order
        </button>
      </div>
    </div>
  );
}