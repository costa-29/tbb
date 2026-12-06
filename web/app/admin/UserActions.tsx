"use client";

import { useState } from "react";

export default function UserActions({ user }: { user: any }) {
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleToggleActive = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/toggle-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, isActive: !user.isActive }),
      });
      
      if (res.ok) {
        window.location.href = window.location.href; 
      } else {
        const data = await res.json();
        alert(`Failed: ${data.error}`);
        setLoading(false);
      }
    } catch (error) {
      alert("Network error occurred.");
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, role: user.role }),
      });
      if (res.ok) {
        window.location.href = window.location.href;
      } else {
        const data = await res.json();
        alert(`Failed to verify: ${data.error}`);
        setLoading(false);
      }
    } catch (error) {
      alert("Network error.");
      setLoading(false);
    }
  };

  const isVerified = user.role === "BUILDER" ? user.builderProfile?.isVerified : user.supplierProfile?.isVerified;

  // 1. Extract the profile and the National ID filename
  const profile = user.role === "BUILDER" ? user.builderProfile : user.supplierProfile;
  const nationalIdFile = profile?.nationalIdUrl;
  // 2. Build the secure API URL if the file exists
  const secureIdUrl = nationalIdFile ? `/api/admin/secure-id?file=${nationalIdFile}` : null;

  return (
    <div className="d-flex gap-2">
      <button onClick={() => setShowModal(true)} className="btn btn-sm btn-outline-primary fw-bold rounded-pill">
        View Details
      </button>

      {!isVerified && (
        <button onClick={handleVerify} disabled={loading} className="btn btn-sm btn-success fw-bold rounded-pill">
          {loading ? "Wait..." : "✓ Verify"}
        </button>
      )}

      <button 
        onClick={handleToggleActive} 
        disabled={loading} 
        className={`btn btn-sm fw-bold rounded-pill ${user.isActive ? 'btn-outline-danger' : 'btn-danger'}`}
      >
        {loading ? "Wait..." : (user.isActive ? "Suspend" : "Activate")}
      </button>

      {showModal && (
        <>
          <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex={-1}>
            <div className="modal-dialog modal-dialog-centered modal-lg"> {/* Added modal-lg for better image size */}
              <div className="modal-content">
                <div className="modal-header bg-light">
                  <h5 className="modal-title fw-bold">User Details</h5>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                </div>
                <div className="modal-body p-4">
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <p className="mb-1"><strong>Name:</strong> {user.fullName}</p>
                      <p className="mb-1"><strong>Email:</strong> {user.email}</p>
                      <p className="mb-1"><strong>Phone:</strong> {user.phone || 'Not provided'}</p>
                    </div>
                    <div className="col-md-6">
                      <p className="mb-1"><strong>Role:</strong> <span className="badge bg-primary">{user.role}</span></p>
                      <p className="mb-1"><strong>Registered:</strong> {new Date(user.createdAt).toLocaleString()}</p>
                    </div>
                  </div>

                  <hr />

                  {/* 3. Display the National ID Image */}
                  <h6 className="fw-bold mb-3">Verification Documents</h6>
                  {secureIdUrl ? (
                    <div className="text-center bg-light p-3 rounded border">
                      <p className="text-muted small fw-bold mb-2">National ID (NIDA)</p>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={secureIdUrl} 
                        alt="National ID" 
                        className="img-fluid rounded shadow-sm" 
                        style={{ maxHeight: "350px", objectFit: "contain" }} 
                      />
                    </div>
                  ) : (
                    <div className="alert alert-warning py-2 mb-0">
                      No National ID uploaded for this user.
                    </div>
                  )}

                </div>
                <div className="modal-footer border-0">
                  <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={() => setShowModal(false)}>Close</button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
}