"use client";

export default function LogoutButton() {
  const handleLogout = async () => {
    try {
      // Send the POST request to your API
      await fetch("/api/logout", { method: "POST" });
      
      // Force a full page reload to clear all caches and show the "Log In" button
      window.location.href = "/";
    } catch (error) {
      alert("Failed to logout");
    }
  };

  return (
    <button onClick={handleLogout} className="btn btn-danger rounded-pill px-4 fw-medium">
      Logout
    </button>
  );
}