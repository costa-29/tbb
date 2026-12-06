"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function VerifyButton({ userId, role }: { userId: string, role: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role }),
      });

      if (res.ok) {
        router.refresh(); // Refresh the page to show the new verified status
      } else {
        alert("Failed to verify. Make sure you are an Admin.");
      }
    } catch (error) {
      alert("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={handleVerify} disabled={loading} className="btn btn-sm btn-success fw-bold rounded-pill px-3">
      {loading ? "..." : "✓ Verify"}
    </button>
  );
}