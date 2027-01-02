import type {APIRoute} from 'astro';
import {db} from '../../../lib/db';
import {member} from '../../../lib/auth';
import {validateDoc,mediaIds,kinds,ValidationError} from '../../../lib/validate';
const headers={'Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff'};
const json=(v:any,status=200)=>Response.json(v,{status,headers});
export const GET:APIRoute=async({request})=>{
 const actor=await member(request);if(!actor)return json({error:'Tidak memiliki akses CMS.'},401);
 const sql=db(),docs=await sql`select id,kind,draft,published,reserved_slug,revision,updated_at,published_at,updated_by from cms_document where ${actor.role!=='author'} or updated_by=${actor.id} order by updated_at desc`;
 const categories=await sql`select id,draft->>'title' as title from cms_document where kind='category' order by title`;
 return json({actor,docs,categories});
};
export const POST:APIRoute=async({request})=>{
 const actor=await member(request);if(!actor)return json({error:'Tidak memiliki akses CMS.'},401);
 try{
  if(!request.headers.get('content-type')?.includes('application/json'))return json({error:'Format tidak valid.'},415);
  const text=await request.text();if(text.length>2_000_000)return json({error:'Dokumen terlalu besar.'},413);
  const b=JSON.parse(text);const {kind,action}=b;
  if(!kinds.includes(kind)||!['save','publish','unpublish','restore'].includes(action))return json({error:'Aksi tidak valid.'},400);
  if(actor.role==='author'&&(kind!=='post'||action!=='save'))return json({error:'Penulis hanya dapat menyimpan draf sendiri.'},403);
  const sql=db(),id=String(b.id||crypto.randomUUID()),rev=Number(b.revision)||0;
  if(!/^[a-zA-Z0-9_.-]{1,150}$/.test(id)||rev<0||!Number.isInteger(rev))return json({error:'Identitas tidak valid.'},400);
  const [existing]=await sql`select id,kind,revision,updated_by,draft,published,reserved_slug from cms_document where id=${id}`;
  if(existing&&(existing.kind!==kind||existing.revision!==rev||(actor.role==='author'&&existing.updated_by!==actor.id)))return json({error:'Data berubah atau akses ditolak. Muat kembali sebelum menyimpan.'},409);
  if(!existing&&(rev!==0||action==='restore'||action==='unpublish'))return json({error:'Dokumen tidak ditemukan.'},404);
  let raw=b.data;
  if(action==='restore'){const [snap]=await sql`select snapshot from cms_revision where document_id=${id} and revision=${Number(b.restoreRevision)}`;if(!snap)return json({error:'Revisi tidak ditemukan.'},404);raw=snap.snapshot;}
  if(action==='unpublish')raw=existing.draft;
  const clean=validateDoc(kind,raw,action==='publish');
  if(kind==='post'&&clean.categoryId){const [category]=await sql`select id,published from cms_document where kind='category' and id=${clean.categoryId}`;if(!category||(action==='publish'&&!category.published))return json({error:'Kategori belum dipublikasikan.'},400);}
  const urlKind=kind==='post'||kind==='page';
  if(urlKind&&existing?.reserved_slug&&existing.reserved_slug!==clean.slug)return json({error:'URL yang pernah diterbitkan tidak boleh diubah, meski konten sedang ditarik.'},409);
  if(urlKind&&action==='publish'){const [owner]=await sql`select id from cms_document where kind=${kind} and reserved_slug=${clean.slug} and id<>${id}`;if(owner)return json({error:'URL ini sudah dimiliki konten lain, termasuk konten yang sedang ditarik.'},409);}
  const ids=mediaIds(clean);
  if(ids.length){const found=await sql`select id from cms_media where id=any(${ids}::text[])`;if(found.length!==ids.length)return json({error:'Ada gambar yang belum tersimpan.'},400);}
  const payload=JSON.stringify(clean),publishing=action==='publish',unpublishing=action==='unpublish';
  let rows;
  if(!existing){
   rows=await sql`with changed as (
    insert into cms_document(id,kind,draft,published,reserved_slug,revision,updated_by,published_at)
    values(${id},${kind},${payload}::jsonb,case when ${publishing} then ${payload}::jsonb else null end,case when ${publishing&&urlKind} then ${urlKind?clean.slug:null} else null end,1,${actor.id},case when ${publishing} then now() else null end)
    on conflict(id) do nothing returning *
   ), history as (insert into cms_revision(document_id,revision,snapshot,actor,action) select id,revision,draft,${actor.id},${action} from changed)
   , media as (update cms_media set is_public=true where ${publishing} and id=any(${ids}::text[]) and exists(select 1 from changed))
   select id,kind,draft,published,reserved_slug,revision,updated_at,published_at,updated_by from changed`;
  }else{
   rows=await sql`with changed as (
    update cms_document set draft=${payload}::jsonb,reserved_slug=case when ${publishing&&urlKind} then coalesce(reserved_slug,${urlKind?clean.slug:null}) else reserved_slug end,published=case when ${publishing} then ${payload}::jsonb when ${unpublishing} then null else published end,
    published_at=case when ${publishing} then now() when ${unpublishing} then null else published_at end,revision=revision+1,updated_at=now(),updated_by=${actor.id}
    where id=${id} and revision=${rev} returning *
   ), history as (insert into cms_revision(document_id,revision,snapshot,actor,action) select id,revision,draft,${actor.id},${action} from changed)
   , media as (update cms_media set is_public=true where ${publishing} and id=any(${ids}::text[]) and exists(select 1 from changed))
   select id,kind,draft,published,reserved_slug,revision,updated_at,published_at,updated_by from changed`;
  }
  if(!rows[0])return json({error:'Ada perubahan bersamaan. Muat kembali.'},409);
  return json({doc:rows[0]});
 }catch(e:any){if(e?.code==='23505')return json({error:'URL sudah dimiliki konten lain, termasuk konten yang ditarik.'},409);if(e?.code==='23514')return json({error:'URL yang pernah diterbitkan tidak dapat diubah.'},409);return json({error:e instanceof ValidationError?e.message:'Penyimpanan gagal. Coba lagi.'},400);}
};
