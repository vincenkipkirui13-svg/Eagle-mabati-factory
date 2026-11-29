import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return NextResponse.json({ error: "Admin password is not configured." }, { status: 503 });
  const suppliedUser = String(body.username || "");
  const suppliedPass = String(body.password || "");
  const safeEqual = (a: string, b: string) => {
    const aa = Buffer.from(a); const bb = Buffer.from(b);
    return aa.length === bb.length && timingSafeEqual(aa, bb);
  };
  if (!safeEqual(suppliedUser, username) || !safeEqual(suppliedPass, password)) {
    return NextResponse.json({ error: "Incorrect username or password." }, { status: 401 });
  }
  const response = NextResponse.json({ success: true });
  response.cookies.set("eagle_admin", process.env.ADMIN_SESSION_SECRET || password, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 8
  });
  return response;
}
