import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "football-app-secret-key-2024";

export interface JWTPayload {
  userId: number;
  email: string;
  name: string;
  role: string;
  isGuest?: boolean;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

// Allows actions by either logged in user or guest session
export async function getSessionUser(): Promise<JWTPayload> {
  const user = await getCurrentUser();
  if (user) return user;
  return {
    userId: 1, // fallback to guest/demo user
    email: "guest@footscore.com",
    name: "Guest Fan",
    role: "fan",
    isGuest: true,
  };
}
