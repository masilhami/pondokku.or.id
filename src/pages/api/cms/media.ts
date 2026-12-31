import type {APIRoute} from 'astro';
import {db} from '../../../lib/db';import {member} from '../../../lib/auth';
const json=(v:any,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'private,no-store'}});
export const GET:APIRoute=async({request,url})=>{const a=await member(request);if(!a)return json({error:'Tidak memiliki akses.'},401);const id=url.searchParams.get('id');if(id){const [m]=await db()`select content_type,encode(bytes,'base64') as encoded from cms_media where id=${id}`;if(!m)return json({error:'Gambar tidak ditemukan.'},404);return new Response(Uint8Array.from(atob(m.encoded),x=>x.charCodeAt(0)),{headers:{'Content-Type':m.content_type,'Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff'}});}return json({items:await db()`select id,filename,content_type,size,is_public,created_at from cms_media order by created_at desc limit 200`});};
function sniff(a:Uint8Array){if(a[0]===255&&a[1]===216&&a[2]===255)return 'image/jpeg';if(a.slice(0,8).join(',')==='137,80,78,71,13,10,26,10')return 'image/png';const s=new TextDecoder().decode(a.slice(0,16));if(s.startsWith('RIFF')&&s.slice(8,12)==='WEBP')return 'image/webp';if(s.startsWith('GIF87a')||s.startsWith('GIF89a'))return 'image/gif';return '';}
export const POST:APIRoute=async({request})=>{const a=await member(request);if(!a)return json({error:'Tidak memiliki akses.'},401);if(Number(request.headers.get('content-length')||0)>9_000_000)return json({error:'Maksimal 8 MB.'},413);try{
 const f=(await request.formData()).get('file');if(!(f instanceof File)||!f.size||f.size>8388608)return json({error:'Pilih gambar maksimal 8 MB.'},400);
 const bytes=new Uint8Array(await f.arrayBuffer()),mime=sniff(bytes);if(!mime)return json({error:'Hanya JPEG, PNG, WebP atau GIF.'},400);
 const digest=await crypto.subtle.digest('SHA-256',bytes),id=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
 let base64='';const chunk=8192;for(let i=0;i<bytes.length;i+=chunk)base64+=String.fromCharCode(...bytes.subarray(i,i+chunk));base64=btoa(base64);
 await db()`insert into cms_media(id,filename,content_type,bytes,size) values(${id},${f.name.slice(0,200)},${mime},decode(${base64},'base64'),${f.size}) on conflict(id) do nothing`;
 return json({id,filename:f.name,asset:{_ref:id,url:'/media/'+id}});
}catch{return json({error:'Pengunggahan gagal.'},400);}};
