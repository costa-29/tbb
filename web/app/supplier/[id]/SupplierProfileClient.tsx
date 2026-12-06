"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SupplierProfileClient({ materials, supplierId }: { materials: any[], supplierId: string }) {
  const router = useRouter();
  const [cart, setCart] = useState<{ [key: string]: number }>({});
  const [phone, setPhone] = useState("");
  const [clientName, setClientName] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  
  // State to hold the tracking code after success
  const [trackingCode, setTrackingCode] = useState<string | null>(null);

  const addToCart = (id: string) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => {
      const newCart = { ...prev };
      if (newCart[id] > 1) newCart[id] -= 1;
      else delete newCart[id];
      return newCart;
    });
  };

  const handleOrder = async () => {
    if (!clientName) return alert("Please enter your name.");
    if (!phone) return alert("Please enter your phone number.");
    if (!deliveryAddress) return alert("Please enter your delivery address.");
    if (Object.keys(cart).length === 0) return alert("Your cart is empty.");

    setIsSubmitting(true);
    const items = Object.keys(cart).map((id) => {
      const mat = materials.find((m) => m.id === id);
      return { name: mat.name, price: mat.price, quantity: cart[id] };
    });
    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    try {
      const res = await fetch("/api/order-material", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          supplierId, items, totalAmount, clientPhone: phone, clientName, deliveryAddress 
        }),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setTrackingCode(data.reference); // Save the code to state
        setCart({}); // Clear cart
      } else {
        alert("Failed to send order.");
      }
    } catch (error) {
      alert("Network error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show success screen with tracking code
  if (trackingCode) {
    return (
      <div className="card shadow-sm border-0 mt-4">
        <div className="card-body text-center p-5">
          <div className="bg-success text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px', fontSize: '1.5rem' }}>✓</div>
          <h3 className="fw-bold mb-2">Order Placed Successfully!</h3>
          <p className="text-muted mb-4">The supplier will contact you shortly.</p>
          
          <div className="alert alert-warning mb-4">
            <strong>Your Order Tracking Code:</strong>
            <h4 className="mt-2 mb-0 fw-bold">{trackingCode}</h4>
          </div>
          
          <p className="small text-muted mb-4">Please save this code to track your order.</p>
          
          <button onClick={() => router.push("/track")} className="btn btn-outline-primary rounded-pill px-4">
            Track Order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Materials List */}
      <div className="card shadow-sm border-0 mb-4">
        <div 
          className="card-header bg-white py-3 d-flex justify-content-between align-items-center" 
          style={{ cursor: "pointer" }}
          onClick={() => setIsOpen(!isOpen)}
        >
          <h4 className="fw-bold m-0 text-dark">Available Materials ({materials.length})</h4>
          <button className="btn btn-sm btn-outline-secondary rounded-circle" style={{ width: "35px", height: "35px" }}>
            {isOpen ? "−" : "+"}
          </button>
        </div>
        
        {isOpen && (
          <div className="card-body border-top">
            <div className="row g-3">
              {materials.map((mat) => (
                <div className="col-md-6" key={mat.id}>
                  <div className="card h-100 shadow-sm border bg-light">
                    {mat.image && <img src={mat.image} className="card-img-top object-fit-cover" style={{ height: '180px' }} alt={mat.name} />}
                    <div className="card-body p-3">
                      <h5 className="fw-bold mb-1">{mat.name}</h5>
                      <p className="text-success fw-bold mb-2">TZS {mat.price.toLocaleString()}</p>
                      <div className="d-flex align-items-center gap-2 mt-3">
                        <button onClick={() => removeFromCart(mat.id)} className="btn btn-sm btn-outline-secondary">-</button>
                        <span className="fw-bold">{cart[mat.id] || 0}</span>
                        <button onClick={() => addToCart(mat.id)} className="btn btn-sm btn-outline-primary">+</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Cart Section */}
      <div className="card shadow-sm border-0 mt-4">
        <div className="card-header bg-white py-3">
          <h4 className="fw-bold m-0 text-success">Your Cart</h4>
        </div>
        <div className="card-body">
          {Object.keys(cart).length === 0 ? (
            <p className="text-muted">Click the (+) button on the materials above to add them to your cart.</p>
          ) : (
            <ul className="list-group mb-3">
              {Object.keys(cart).map((id) => {
                const mat = materials.find((m) => m.id === id);
                return (
                  <li key={id} className="list-group-item d-flex justify-content-between align-items-center">
                    <span>{mat.name} x {cart[id]}</span>
                    <span className="fw-bold">TZS {(mat.price * cart[id]).toLocaleString()}</span>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mb-3">
            <label className="form-label fw-bold">Your Name</label>
            <input type="text" className="form-control" placeholder="e.g. Maria Kibena" value={clientName} onChange={(e) => setClientName(e.target.value)} />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Your Phone Number</label>
            <input type="tel" className="form-control" placeholder="0712 345 678" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Delivery Address</label>
            <input type="text" className="form-control" placeholder="e.g. Mbezi Beach, Dar es Salaam" value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} />
          </div>

          <button onClick={handleOrder} className="btn btn-success w-100 fw-bold py-2" disabled={isSubmitting}>
            {isSubmitting ? "Sending Order..." : "Confirm Order"}
          </button>
        </div>
      </div>
    </div>
  );
}