import { NextResponse } from "next/server";
import { put, del, list } from "@vercel/blob";
import { randomUUID } from "crypto";
import { isAdmin } from "@/lib/admin-auth";
import { getSiteSettings } from "@/lib/site-data";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({error:"Unauthorized"},{status:401});
  const settings = await getSiteSettings();
  const result = await list({ prefix:"eagle-site/photos/" });
  const paths = new Map(result.blobs.map(b=>[b.url,b.pathname]));
  return NextResponse.json({ photos: settings.photos.map(url=>({url,pathname:paths.get(url)||""})) });
}
export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({error:"Unauthorized"},{status:401});
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({error:"Choose an image first."},{status:400});
  if (!file.type.startsWith("image/")) return NextResponse.json({error:"Only image files are allowed."},{status:400});
  if (file.size > 8 * 1024 * 1024) return NextResponse.json({error:"Each image must be 8 MB or smaller."},{status:400});
  const ext = (file.name.split(".").pop() || "jpg").replace(/[^a-z0-9]/gi,"").toLowerCase().slice(0,8) || "jpg";
  const blob = await put(`eagle-site/photos/${randomUUID()}.${ext}`, file, { access:"public", addRandomSuffix:false, contentType:file.type });
  return NextResponse.json({url:blob.url,pathname:blob.pathname});
}
export async function DELETE(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({error:"Unauthorized"},{status:401});
  const body = await request.json().catch(()=>({}));
  const url = String(body.url || "");
  if (!url) return NextResponse.json({error:"Invalid photo."},{status:400});
  const current = await getSiteSettings();
  if (!current.photos.includes(url)) return NextResponse.json({error:"Photo not found."},{status:404});
  const pathname = String(body.pathname || "");
  if (pathname.startsWith("eagle-site/photos/")) {
    const result = await list({ prefix:pathname, limit:1 });
    const blob = result.blobs.find(b=>b.pathname===pathname);
    if (blob) await del(blob.url);
  }
  const updated = {...current, photos:current.photos.filter(photo=>photo!==url)};
  await put("eagle-site/site-settings.json", JSON.stringify(updated), { access:"public", contentType:"application/json", addRandomSuffix:false, allowOverwrite:true });
  return NextResponse.json({success:true});
}