"use client";
import { useEffect, useState } from "react";
type Photo = {url:string;pathname:string};
export default function AdminPage(){
 const [username,setUsername]=useState("admin"),[password,setPassword]=useState(""),[error,setError]=useState(""),[loggedIn,setLoggedIn]=useState(false),[busy,setBusy]=useState(false);
 const [whatsapp,setWhatsapp]=useState("254751993244"),[phone,setPhone]=useState("0751 993 244"),[photos,setPhotos]=useState<Photo[]>([]),[saving,setSaving]=useState(false),[notice,setNotice]=useState("");
 async function load(){
  const [s,p]=await Promise.all([fetch("/api/admin/settings"),fetch("/api/admin/photos")]);
  if(s.ok){const d=await s.json();setWhatsapp(d.whatsapp);setPhone(d.phone)}
  if(p.ok){const d=await p.json();setPhotos(d.photos||[])}
 }
 async function login(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const r=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username,password})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Login failed");setLoggedIn(true);setPassword("");}catch(err){setError(err instanceof Error?err.message:"Unable to sign in")}finally{setBusy(false)}}
 useEffect(()=>{if(loggedIn)load()},[loggedIn]);
 async function save(){setSaving(true);setNotice("");try{const r=await fetch("/api/admin/settings",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({whatsapp,phone,photos:photos.map(p=>p.url)})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not save");setNotice("Your contact details have been saved.")}catch(e){setNotice(e instanceof Error?e.message:"Save failed")}finally{setSaving(false)}}
 async function upload(files:FileList|null){if(!files?.length)return;setNotice("");for(const file of Array.from(files)){const form=new FormData();form.append("file",file);const r=await fetch("/api/admin/photos",{method:"POST",body:form});const d=await r.json();if(!r.ok){setNotice(d.error||"Photo upload failed");return}setPhotos(old=>[...old,{url:d.url,pathname:d.pathname}])}setNotice("Photo upload complete. Save changes to publish it in the gallery.");}
 async function remove(photo:Photo){if(!confirm("Permanently delete this photo?"))return;const r=await fetch("/api/admin/photos",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({pathname:photo.pathname})});const d=await r.json();if(!r.ok){setNotice(d.error||"Could not delete photo");return}setPhotos(old=>old.filter(p=>p.pathname!==photo.pathname));setNotice("Photo deleted. Save changes to update the public gallery.");}
 async function logout(){await fetch("/api/admin/logout",{method:"POST"});setLoggedIn(false)}
 return <main style={{minHeight:"100vh",background:"#f3f6f9",padding:"32px 16px",fontFamily:"Arial,sans-serif",color:"#17283a"}}><div style={{maxWidth:980,margin:"auto"}}><a href="/" style={{color:"#9a6b19",fontWeight:700}}>← View website</a><div style={{background:"#fff",borderRadius:14,padding:28,marginTop:20,boxShadow:"0 12px 40px #10243a12"}}><div style={{fontSize:12,letterSpacing:2,color:"#ad7c27",fontWeight:800}}>EAGLE MABATI LTD</div><h1 style={{margin:"10px 0 6px",fontSize:30}}>Website administration</h1><p style={{color:"#687789",lineHeight:1.6}}>Manage the public website's photos and contact details.</p>
 {!loggedIn?<form onSubmit={login} style={{display:"grid",gap:14,maxWidth:420,marginTop:28}}><label>Username<input value={username} onChange={e=>setUsername(e.target.value)} required style={field}/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required style={field}/></label>{error&&<p style={{color:"#b42318"}}>{error}</p>}<button disabled={busy} style={button}>{busy?"Signing in…":"Sign in"}</button></form>:<div style={{marginTop:26,display:"grid",gap:28}}>
 <section><div style={sectionTitle}>Contact details</div><p style={muted}>These numbers are used by the call and WhatsApp buttons across the website.</p><div style={grid}><label>WhatsApp number (include country code)<input value={whatsapp} onChange={e=>setWhatsapp(e.target.value)} placeholder="2547XXXXXXXX" style={field}/></label><label>Call number (display format)<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="07XX XXX XXX" style={field}/></label></div></section>
 <section><div style={sectionTitle}>Website photos</div><p style={muted}>Upload JPG, PNG or WebP images up to 8 MB each. You can add or remove photos here.</p><label style={{...button,display:"inline-block"}}>＋ Add photos<input type="file" accept="image/*" multiple onChange={e=>upload(e.target.files)} style={{display:"none"}}/></label><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:12,marginTop:18}}>{photos.map(p=><div key={p.pathname} style={{border:"1px solid #e1e7ed",borderRadius:9,overflow:"hidden"}}><img src={p.url} alt="Website gallery" style={{width:"100%",height:115,objectFit:"cover",display:"block"}}/><button onClick={()=>remove(p)} style={{...removeButton,width:"100%"}}>Remove photo</button></div>)}</div><p style={muted}>{photos.length} photo(s) in the gallery.</p></section>
 <div style={{display:"flex",gap:12,flexWrap:"wrap"}}><button onClick={save} disabled={saving} style={button}>{saving?"Saving…":"Save website changes"}</button><button onClick={logout} style={secondary}>Sign out</button></div>{notice&&<p role="status" style={{color:"#246b43",fontWeight:700}}>{notice}</p>}
 </div>}
 </div></div></main>
}
const field:React.CSSProperties={display:"block",width:"100%",padding:12,marginTop:7,border:"1px solid #d8e0e8",borderRadius:6,boxSizing:"border-box"};
const button:React.CSSProperties={padding:"13px 18px",background:"#d9a441",color:"#13283c",border:0,borderRadius:6,fontWeight:800,cursor:"pointer"};
const secondary:React.CSSProperties={padding:"13px 18px",background:"#e9eef3",color:"#17283a",border:0,borderRadius:6,fontWeight:700,cursor:"pointer"};
const removeButton:React.CSSProperties={padding:9,background:"#fff1f0",color:"#b42318",border:0,cursor:"pointer",fontWeight:700};
const sectionTitle:React.CSSProperties={fontSize:20,fontWeight:800,marginBottom:5};
const muted:React.CSSProperties={color:"#687789",lineHeight:1.6,fontSize:14};
const grid:React.CSSProperties={display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:16};
