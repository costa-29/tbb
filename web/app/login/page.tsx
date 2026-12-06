"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");

    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Invalid email or password");
      setLoading(false);
    } else {
      // Changed: Redirect to the dashboard profile page
      router.push("/profile");
      router.refresh();
    }
  };

  return (
    <div className="min-vh-100 bg-light d-flex align-items-center py-5">
      <div className="container" style={{ maxWidth: "480px" }}>
        <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
          
          {/* Header */}
          <div className="bg-primary text-white p-4 text-center">
            <div className="bg-white text-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3 shadow-sm" style={{ width: '60px', height: '60px', fontSize: '1.8rem', fontWeight: 'bold' }}>
              T
            </div>
            <h3 className="fw-bold mb-1">Welcome Back</h3>
            <p className="mb-0 text-white-50 small">Log in to your Trust Bongo Builders account.</p>
          </div>

          <div className="card-body p-5 bg-white">
            {error && <div className="alert alert-danger small fw-medium">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="form-label fw-bold small text-dark">Email Address</label>
                <input 
                  type="email" 
                  name="email" 
                  className="form-control form-control-lg bg-light border-0 shadow-sm" 
                  required 
                  placeholder="name@example.com" 
                />
              </div>
              
              <div className="mb-4">
                <label className="form-label fw-bold small text-dark">Password</label>
                <input 
                  type="password" 
                  name="password" 
                  className="form-control form-control-lg bg-light border-0 shadow-sm" 
                  required 
                  placeholder="Enter your password" 
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg w-100 fw-bold rounded-pill shadow-sm mb-4" disabled={loading}>
                {loading ? "Logging in..." : "Log In"}
              </button>

              <div className="text-center border-top pt-4">
                <p className="text-muted small mb-0">
                  Don't have an account? <Link href="/register" className="text-primary fw-bold text-decoration-none">Sign up here</Link>
                </p>
              </div>
            </form>

          </div>
        </div>
      </div>
    </div>
  );
}