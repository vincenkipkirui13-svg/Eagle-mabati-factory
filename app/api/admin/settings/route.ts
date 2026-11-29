import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { randomUUID } from "crypto";
import { isAdmin } from "@/lib/admin-auth";
import { getSiteSettings, defaultSettings } from "@/lib/site-data";
export const dynamic="force-dynamic";
export async function GET(){if(!(await isAdmin()))return NextResponse.json({error:"Unauthorized"},{status:401});return NextResponse.json(await getSiteSettings())}
export async function PUT(request:Request){
 if(!(await isAdmin()))return NextResponse.json({error:"Unauthorized"},{status:401});
 const body=await request.json().catch(()=>null);if(!body)return NextResponse.json({error:"Invalid settings."},{status:400});
 const whatsapp=String(body.whatsapp||"").replace(/\\D/g,""),phone=String(body.phone||"").trim();
 if(whatsapp.length<10||whatsapp.length>15||!phone||phone.length>40)return NextResponse.json({error:"Enter a valid WhatsApp number and call number."},{status:400});
 const current=await getSiteSettings();
 const value={
  ...current,...body,whatsapp,phone,
  email:String(body.email||current.email).slice(0,120),
  location:String(body.location||current.location).slice(0,200),
  delivery:String(body.delivery||current.delivery).slice(0,500),
  heroTitle:String(body.heroTitle||current.heroTitle).slice(0,160),\n  heroImage:String(body.heroImage||current.heroImage).slice(0,2000),\n  siteIcon:String(body.siteIcon||current.siteIcon).slice(0,2000),
  heroText:String(body.heroText||current.heroText).slice(0,500),
  aboutTitle:String(body.aboutTitle||current.aboutTitle).slice(0,160),
  aboutText:String(body.aboutText||current.aboutText).slice(0,1500),
  photos:Array.isArray(body.photos)?body.photos.filter((x:unknown)=>typeof x==="string").slice(0,30):current.photos,
  products:Array.isArray(body.products)?body.products.slice(0,60):current.products,
  faqs:Array.isArray(body.faqs)?body.faqs.slice(0,40):current.faqs,
  testimonials:Array.isArray(body.testimonials)?body.testimonials.slice(0,40):current.testimonials
 };
 await put("eagle-site/settings/"+Date.now()+"-"+randomUUID()+".json",JSON.stringify(value),{access:"public",contentType:"application/json",addRandomSuffix:false});
 return NextResponse.json(value)
}
