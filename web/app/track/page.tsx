"use client";

import { useState } from "react";

export default function TrackOrder() {
  const [code, setCode] = useState("");
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const res = await fetch(`/api/track-order?reference=${code}`);
      const data = await res.json();

      if (res.ok) {
        setOrder(data);
      } else {
        setError(data.error || "Order not found.");
      }
    } catch (err) {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 bg-light py-5">
      <div className="container" style={{ maxWidth: '600px' }}>
        <div className="card shadow-sm border-0">
          <div className="card-body p-5">
            <h3 className="fw-bold text-center mb-4">Track Your Order</h3>
            
            <form onSubmit={handleTrack} className="mb-4">
              <label className="form-label fw-bold">Enter Order Tracking Code</label>
              <div className="input-group">
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Paste your code here" 
                  value={code} 
                  onChange={(e) => setCode(e.target.value)} 
                  required 
                />
                <button type="submit" className="btn btn-success fw-bold" disabled={loading}>
                  {loading ? "Tracking..." : "Track"}
                </button>
              </div>
            </form>

            {error && <div className="alert alert-danger">{error}</div>}

            {order && (
              <div className="border rounded p-4 bg-light">
                <h5 className="fw-bold mb-3">Order Details</h5>
                <p className="mb-1"><strong>Code:</strong> {order.reference}</p>
                <p className="mb-1"><strong>Status:</strong> <span className="badge bg-warning text-dark">{order.status}</span></p>
                <p className="mb-1"><strong>Total Amount:</strong> TZS {order.totalAmount.toLocaleString()}</p>
                <p className="mb-3"><strong>Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>
                
                <h6 className="fw-bold mt-4">Items:</h6>
                <ul className="list-group">
                  {order.items.map((item: any, idx: number) => (
                    <li key={idx} className="list-group-item d-flex justify-content-between">
                      <span>{item.name} x {item.quantity}</span>
                      <span className="fw-bold">TZS {(item.price * item.quantity).toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}