import { NextResponse } from "next/server";
import { put, del, list } from "@vercel/blob";
import { randomUUID } from "crypto";
import { isAdmin } from "@/lib/admin-auth";
import { getSiteSettings } from "@/lib/site-data";
export const runtime="nodejs";export const dynamic="force-dynamic";
export async function GET(){if(!(await isAdmin()))return NextResponse.json({error:"Unauthorized"},{status:401});const s=await getSiteSettings();const r=await list({prefix:"eagle-site/photos/"});const paths=new Map(r.blobs.map(b=>[b.url,b.pathname]));return NextResponse.json({photos:s.photos.map(url=>({url,pathname:paths.get(url)||""}))})}
export async function POST(request:Request){
 if(!(await isAdmin()))return NextResponse.json({error:"Unauthorized"},{status:401});
 const form=await request.formData(),file=form.get("file"),kind=String(form.get("kind")||"gallery");
 if(!["gallery","hero","icon","product","about"].includes(kind))return NextResponse.json({error:"Invalid image type."},{status:400});
 if(!(file instanceof File))return NextResponse.json({error:"Choose an image first."},{status:400});
 if(!file.type.startsWith("image/"))return NextResponse.json({error:"Only image files are allowed."},{status:400});
 if(file.size>8*1024*1024)return NextResponse.json({error:"Each image must be 8 MB or smaller."},{status:400});
 const ext=(file.name.split(".").pop()||"jpg").replace(/[^a-z0-9]/gi,"").toLowerCase().slice(0,8)||"jpg";
 const prefix=kind==="gallery"?"photos": "assets/"+kind;
 const blob=await put("eagle-site/"+prefix+"/"+randomUUID()+"."+ext,file,{access:"public",addRandomSuffix:false,contentType:file.type});
 if(kind==="product"){
  const index=Number(form.get("productIndex"));
  const current=await getSiteSettings();
  if(!Number.isInteger(index)||index<0||index>=current.products.length)return NextResponse.json({error:"Product not found. Refresh the dashboard and try again."},{status:400});
  const products=current.products.map((product,i)=>i===index?{...product,image:blob.url}:product);
  const updated={...current,products};
  await put("eagle-site/settings/"+Date.now()+"-"+randomUUID()+".json",JSON.stringify(updated),{access:"public",contentType:"application/json",addRandomSuffix:false});
 }
 return NextResponse.json({url:blob.url,pathname:blob.pathname})
}
export async function DELETE(request:Request){
 if(!(await isAdmin()))return NextResponse.json({error:"Unauthorized"},{status:401});
 const body=await request.json().catch(()=>({})),url=String(body.url||"");
 if(!url)return NextResponse.json({error:"Invalid photo."},{status:400});
 const current=await getSiteSettings();if(!current.photos.includes(url))return NextResponse.json({error:"Photo not found."},{status:404});
 const pathname=String(body.pathname||"");
 if(pathname.startsWith("eagle-site/photos/")){const r=await list({prefix:pathname,limit:1});const b=r.blobs.find(x=>x.pathname===pathname);if(b)await del(b.url)}
 const updated={...current,photos:current.photos.filter(p=>p!==url)};
 await put("eagle-site/settings/"+Date.now()+"-"+randomUUID()+".json",JSON.stringify(updated),{access:"public",contentType:"application/json",addRandomSuffix:false});
 return NextResponse.json({success:true})
}
