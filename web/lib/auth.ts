import { jwtVerify } from "jose";

const secretEnv = process.env.JWT_SECRET;
if (!secretEnv) {
  // If this throws, it means you forgot to add JWT_SECRET to your .env file
  throw new Error("JWT_SECRET is not set. Refusing to start.");
}
const secret = new TextEncoder().encode(secretEnv);

export type Session = {
  userId: string;
  role?: "CLIENT" | "BUILDER" | "SUPPLIER" | "ADMIN";
};

export async function getSession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    if (typeof payload.userId !== "string") return null;
    return { userId: payload.userId, role: payload.role as Session["role"] };
  } catch {
    return null;
  }
}