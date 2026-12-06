// app/Navbar.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { jwtVerify } from "jose";
import { logoutAction } from "@/app/actions/auth";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback_secret_for_development_only"
);

async function NavbarAuthActions() {
  const cookieStore = await cookies();
  const token = cookieStore.get("tbb_token")?.value;

  let isLoggedIn = false;
  let userRole = "";

  if (token) {
    try {
      const { payload } = await jwtVerify(token, secret);
      isLoggedIn = true;
      userRole = payload.role as string;
    } catch {
      // Invalid or expired token
    }
  }

  return (
    <div className="d-flex gap-3 mt-3 mt-lg-0">
      {isLoggedIn ? (
        <>
          <Link
            href={userRole === "ADMIN" ? "/admin" : "/profile"}
            className="btn btn-outline-dark rounded-pill px-4 fw-medium"
          >
            Dashboard
          </Link>

          <form action={logoutAction}>
            <button
              type="submit"
              className="btn btn-danger rounded-pill px-4 fw-medium"
            >
              Logout
            </button>
          </form>
        </>
      ) : (
        <>
          <Link
            href="/login"
            className="btn btn-outline-dark rounded-pill px-4 fw-medium"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="btn btn-primary rounded-pill px-4 fw-medium shadow-sm"
          >
            Sign Up
          </Link>
        </>
      )}
    </div>
  );
}

export default function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top py-3">
      <div className="container">
        <Link href="/" className="navbar-brand fw-bold fs-4 d-flex align-items-center">
          <img
            src="/bongobuilder.png"
            alt="Trust Bongo Builders Logo"
            className="me-2 rounded shadow-sm object-fit-contain"
            style={{ height: "55px", width: "auto" }}
          />
          <span style={{ color: "#111827", letterSpacing: "-0.5px" }}>
            Trust Bongo Builders
          </span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav mx-auto fw-medium">
            <li className="nav-item">
              <Link className="nav-link text-dark" href="/builders">
                Find Builders
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link text-dark" href="/suppliers">
                Materials
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link text-dark" href="/track">
                Track Order
              </Link>
            </li>
            <li className="nav-item">
              <a className="nav-link text-dark" href="#">
                How it works
              </a>
            </li>
          </ul>

          <Suspense
            fallback={
              <div className="d-flex gap-3 mt-3 mt-lg-0" style={{ minWidth: "190px" }} />
            }
          >
            <NavbarAuthActions />
          </Suspense>
        </div>
      </div>
    </nav>
  );
}