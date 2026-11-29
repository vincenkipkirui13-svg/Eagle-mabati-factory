import { list } from "@vercel/blob";
export type Product = { name:string; category:string; description:string; price:string; specifications:string; image:string; active:boolean };
export type Testimonial = { name:string; location:string; quote:string; rating:number; active:boolean };
export type FAQ = { question:string; answer:string; active:boolean };
export type SiteSettings = {
 whatsapp:string; phone:string; email:string; location:string; delivery:string;
 heroTitle:string; heroText:string; heroImage:string; siteIcon:string; aboutTitle:string; aboutText:string;
 photos:string[]; products:Product[]; faqs:FAQ[]; testimonials:Testimonial[];
};
export const defaultSettings:SiteSettings = {
 whatsapp:"254751993244", phone:"0751 993 244", email:"eaglemabatifactory@gmail.com",
 location:"Nairobi and Embu, Kenya", delivery:"Enquiries welcome from customers across Kenya.",
 heroTitle:"Give your building a roof that stands strong.",\n heroImage:"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85",\n siteIcon:"",
 heroText:"Explore roofing profiles for homes, businesses and construction projects. Get product guidance and request a quotation.",
 aboutTitle:"Roofing conversations made straightforward.",
 aboutText:"Eagle Mabati Ltd serves customers looking for roofing products for residential, commercial and other construction projects. Contact our team to discuss your requirements.",
 photos:[
 "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=85",
 "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85",
 "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=85",
 "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=900&q=85",
 "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=85"
 ],
 products:[
 {name:"Box Profile Mabati",category:"Roofing sheets",description:"A smart-lined roofing profile for contemporary homes, shops and commercial buildings.",price:"Request a quotation",specifications:"Confirm available gauges, colours and lengths with our team.",image:"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85",active:true},
 {name:"Corrugated Mabati",category:"Roofing sheets",description:"A familiar wavy profile suited to residential, utility and agricultural structures.",price:"Request a quotation",specifications:"Confirm available gauges, colours and lengths with our team.",image:"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85",active:true},
 {name:"Versatile Roofing Sheets",category:"Roofing sheets",description:"A decorative roofing option for projects looking for a defined roof-line.",price:"Request a quotation",specifications:"Confirm available gauges, colours and lengths with our team.",image:"https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85",active:true},
 {name:"Tile Profile Sheets",category:"Roofing sheets",description:"A roof profile inspired by traditional roof tiles.",price:"Request a quotation",specifications:"Confirm available gauges, colours and lengths with our team.",image:"https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1000&q=85",active:true},
 {name:"Roofing Accessories",category:"Accessories",description:"Ask about matching accessories and finishing components.",price:"Request a quotation",specifications:"Availability confirmed on enquiry.",image:"https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=1000&q=85",active:true}
 ],
 faqs:[
 {question:"How do I get a quotation?",answer:"Contact us with your location, preferred roofing profile and approximate measurements. You can also share your roof plan.",active:true},
 {question:"Which roofing profile should I choose?",answer:"The right option depends on your building design, roof pitch, budget and preferred appearance. Our team can help you compare available profiles.",active:true},
 {question:"Can I ask about colours and gauges?",answer:"Yes. Contact us to confirm the colours, gauges, lengths and availability currently offered.",active:true},
 {question:"Do you deliver outside Nairobi and Embu?",answer:"We welcome enquiries from customers across Kenya. Contact us with your delivery location so the team can confirm arrangements.",active:true}
 ],
 testimonials:[]
};
export async function getSiteSettings():Promise<SiteSettings>{
 try{
  const result=await list({prefix:"eagle-site/settings/",limit:100});
  const latest=result.blobs.sort((a,b)=>new Date(b.uploadedAt).getTime()-new Date(a.uploadedAt).getTime())[0];
  if(!latest)return defaultSettings;
  const response=await fetch(latest.url,{cache:"no-store"});
  if(!response.ok)return defaultSettings;
  const v=await response.json();
  return {
   ...defaultSettings,...v,
   whatsapp:String(v.whatsapp||defaultSettings.whatsapp).replace(/\\D/g,""),
   phone:String(v.phone||defaultSettings.phone),
   photos:Array.isArray(v.photos)?v.photos.filter((x:unknown)=>typeof x==="string").slice(0,30):defaultSettings.photos,
   products:Array.isArray(v.products)?v.products:defaultSettings.products,
   faqs:Array.isArray(v.faqs)?v.faqs:defaultSettings.faqs,
   testimonials:Array.isArray(v.testimonials)?v.testimonials:defaultSettings.testimonials
  };
 }catch{return defaultSettings}
}
