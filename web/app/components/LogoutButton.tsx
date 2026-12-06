// app/components/LogoutButton.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { logoutAction } from "@/app/actions/auth";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback_secret_for_development_only"
);

async function LogoutButtonInner() {
  const cookieStore = await cookies();
  const token = cookieStore.get("tbb_token")?.value;

  if (!token) return <div style={{ width: "100px" }} />;

  try {
    await jwtVerify(token, secret);
  } catch {
    return <div style={{ width: "100px" }} />;
  }

  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="btn btn-danger rounded-pill px-4 fw-medium"
      >
        Logout
      </button>
    </form>
  );
}

export function LogoutButton() {
  return (
    <Suspense fallback={<div style={{ width: "100px" }} />}>
      <LogoutButtonInner />
    </Suspense>
  );
}