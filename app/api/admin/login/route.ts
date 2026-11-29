import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { adminCookieName, createAdminToken } from "@/lib/admin-auth";
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return NextResponse.json({ error: "Admin password is not configured." }, { status: 503 });
  const equal = (a: string, b: string) => { const x=Buffer.from(a), y=Buffer.from(b); return x.length===y.length && timingSafeEqual(x,y); };
  if (!equal(String(body.username || ""), username) || !equal(String(body.password || ""), password))
    return NextResponse.json({ error: "Incorrect username or password." }, { status: 401 });
  const response = NextResponse.json({ success: true });
  response.cookies.set(adminCookieName, createAdminToken(), { httpOnly:true, secure:process.env.NODE_ENV==="production", sameSite:"strict", path:"/", maxAge:8*60*60 });
  return response;
}
