import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { isAdmin } from "@/lib/admin-auth";
import { getSiteSettings } from "@/lib/site-data";
export const dynamic = "force-dynamic";
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({error:"Unauthorized"},{status:401});
  return NextResponse.json(await getSiteSettings());
}
export async function PUT(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({error:"Unauthorized"},{status:401});
  const body = await request.json().catch(()=>null);
  if (!body) return NextResponse.json({error:"Invalid settings."},{status:400});
  const whatsapp = String(body.whatsapp || "").replace(/\D/g,"");
  const phone = String(body.phone || "").trim();
  if (whatsapp.length < 10 || whatsapp.length > 15 || !phone || phone.length > 40)
    return NextResponse.json({error:"Enter a valid WhatsApp number and call number."},{status:400});
  const current = await getSiteSettings();
  const photos = Array.isArray(body.photos) ? body.photos.filter((x:unknown)=>typeof x==="string").slice(0,30) : current.photos;
  const value = { whatsapp, phone, photos };
  await put("eagle-site/site-settings.json", JSON.stringify(value), { access:"public", contentType:"application/json", addRandomSuffix:false, allowOverwrite:true });
  return NextResponse.json(value);
}