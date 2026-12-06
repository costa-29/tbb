import { NextResponse } from "next/server";

export async function POST(req: Request) {
  // Create a redirect response back to the homepage
  const response = NextResponse.redirect(new URL("/", req.url), 303);

  // Delete the cookie by setting maxAge to 0
  response.cookies.set("tbb_token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });

  return response;
}