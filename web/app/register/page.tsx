"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState("BUILDER");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    formData.append("role", role);

    const res = await fetch("/api/register", {
      method: "POST",
      body: formData, // <-- Sending FormData, NOT JSON
    });

    const result = await res.json();

    if (!res.ok) {
      setError(result.error || "Something went wrong");
      setLoading(false);
    } else {
      router.push("/login");
    }
  };

  return (
    <div className="min-vh-100 bg-light py-5 d-flex align-items-center">
      <div className="container" style={{ maxWidth: '500px' }}>
        <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
          
          <div className="bg-primary text-white p-4 text-center">
            <h2 className="fw-bold mb-1">Create an Account</h2>
            <p className="mb-0 text-white-50">Join Trust Bongo Builders today</p>
          </div>

          <div className="card-body p-5 bg-white">
            {error && <div className="alert alert-danger small fw-medium">{error}</div>}

            <form onSubmit={handleSubmit}>
              
              {/* Role Selection */}
              <div className="mb-4">
                <label className="form-label fw-bold small text-dark">I am a...</label>
                <select 
                  className="form-select form-select-lg fw-medium bg-light border-0 shadow-sm" 
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  style={{ cursor: 'pointer' }}
                >
                  <option value="BUILDER">Builder / Contractor</option>
                  <option value="SUPPLIER">Material Supplier</option>
                </select>
              </div>

              {/* Basic Info */}
              <div className="mb-3">
                <label className="form-label fw-bold small text-dark">Full Name</label>
                <input type="text" name="fullName" className="form-control form-control-lg bg-light border-0 shadow-sm" placeholder="e.g. Juma Mwanga" required />
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold small text-dark">Phone Number</label>
                <input type="tel" name="phone" className="form-control form-control-lg bg-light border-0 shadow-sm" placeholder="0712 345 678" required />
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold small text-dark">Email Address</label>
                <input type="email" name="email" className="form-control form-control-lg bg-light border-0 shadow-sm" placeholder="name@example.com" required />
              </div>

              <div className="mb-4">
                <label className="form-label fw-bold small text-dark">Password</label>
                <input type="password" name="password" className="form-control form-control-lg bg-light border-0 shadow-sm" placeholder="Create a strong password" required minLength={6} />
              </div>

              {/* National ID Upload */}
              <div className="mb-4 p-3 bg-warning bg-opacity-10 rounded-3 border border-warning">
                <label className="form-label fw-bold small text-dark">
                  National ID (NIDA) <span className="text-danger">*</span>
                </label>
                <input 
                  type="file" 
                  name="nationalId" 
                  className="form-control form-control-sm" 
                  accept="image/*" 
                  required 
                />
                <small className="text-muted d-block mt-2">
                  To prevent fake accounts, please upload a clear photo of your NIDA. Kept private.
                </small>
              </div>

              <button type="submit" className="btn btn-primary btn-lg w-100 fw-bold rounded-pill shadow-sm mb-4" disabled={loading}>
                {loading ? "Creating Account..." : "Create Account"}
              </button>

              <div className="text-center border-top pt-4">
                <p className="text-muted small mb-0">
                  Already have an account? <Link href="/login" className="text-primary fw-bold text-decoration-none">Log in here</Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}