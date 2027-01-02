/** One-time, read-only legacy export -> isolated Neon target. No live Sanity mutations. */
import {neon} from '@neondatabase/serverless';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
if(!process.env.DATABASE_URL)throw Error('DATABASE_URL required');
const verifyOnly=process.argv.includes('--verify');
if(!verifyOnly && process.env.IMPORT_CONFIRM!=='pondokku-astro')throw Error('Set IMPORT_CONFIRM=pondokku-astro for the isolated target.');
const sql=neon(process.env.DATABASE_URL);
const q='*[_type in ["post","category","iklan","slideshow","prestasi","sanity.imageAsset"] && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]';
const url=new URL('https://49hcvicd.api.sanity.io/v2026-09-17/data/query/production');url.searchParams.set('query',q);url.searchParams.set('perspective','published');
const res=await fetch(url);if(!res.ok)throw Error('Legacy export failed '+res.status);
const {result}=await res.json();const records=result.filter(x=>x._type!=='sanity.imageAsset'),assets=result.filter(x=>x._type==='sanity.imageAsset');
if(!records.length)throw Error('Unexpected empty source.');
const slugs=records.filter(d=>d._type==='post').map(d=>d.slug?.current);if(slugs.some(s=>!s)||new Set(slugs).size!==slugs.length)throw Error('Duplicate/missing slugs, manual review required.');
const map=new Map(), sourceMedia=[];
for(const a of assets){
 const u=new URL(a.url);if(u.hostname!=='cdn.sanity.io'||!u.pathname.startsWith('/images/49hcvicd/production/'))throw Error('Unexpected source asset location.');
 const r=await fetch(u);if(!r.ok)throw Error('Image download failed');const bytes=Buffer.from(await r.arrayBuffer());if(!bytes.length||bytes.length>8388608)throw Error('Asset exceeds migration cap.');
 const mime=r.headers.get('content-type')?.split(';')[0];if(!['image/jpeg','image/png','image/webp','image/gif'].includes(mime))throw Error('Unsupported asset format');
 const id=createHash('sha256').update(bytes).digest('hex');map.set(a._id,id);
 sourceMedia.push({id,size:bytes.length,mime,legacyId:a._id});
 if(!verifyOnly)await sql`insert into cms_media(id,filename,content_type,bytes,size,is_public) values(${id},${a.originalFilename||a._id},${mime},decode(${bytes.toString('base64')},'base64'),${bytes.length},true) on conflict(id) do nothing`;
}
function adapt(v){if(Array.isArray(v))return v.map(adapt);if(!v||typeof v!=='object')return v;const out={};for(const [k,x] of Object.entries(v))out[k]=adapt(x);if(v.asset?._ref){const id=map.get(v.asset._ref);if(!id)throw Error('Missing asset '+v.asset._ref);out.asset={_ref:id,url:'/media/'+id};}return out;}
const imported=[],manifest=[];
const sourceIds=new Set(records.map(d=>d._id));
function canonical(value){if(Array.isArray(value))return value.map(canonical);if(!value||typeof value!=='object')return value;return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));}
const digest=(v)=>createHash('sha256').update(JSON.stringify(canonical(v))).digest('hex');
const checks=verifyOnly?await sql`select d.id,d.kind,d.draft,d.published,d.reserved_slug,d.revision,d.updated_by,exists(select 1 from cms_revision r where r.document_id=d.id and r.action='legacy-import') as was_imported from cms_document d order by d.id`:[];
for(const d of records){
 const p=adapt(d);for(const k of ['_id','_type','_rev','_createdAt','_updatedAt'])delete p[k];
 if(d._type==='post'){p.slug=d.slug.current;p.categoryId=d.category?._ref||'';delete p.category;p.publishedAt=d.publishedAt||null;}
 if(d._type==='prestasi')p.title=d.jenisLomba;
 const json=JSON.stringify(p);
 if(verifyOnly){
  const actual=checks.find(r=>r.id===d._id);const expectedHash=digest(p);
  const status=!actual?'missing':actual.kind!==d._type?'kind-mismatch':!actual.published?'unpublished-in-target':digest(actual.published)!==expectedHash?'published-content-differs':digest(actual.draft)!==expectedHash?'target-draft-differs':d._type==='post'&&actual.reserved_slug!==p.slug?'url-reservation-mismatch':'unchanged';
  manifest.push({id:d._id,kind:d._type,slug:p.slug||null,sourceRevision:d._rev,sourceUpdatedAt:d._updatedAt,sourceHash:expectedHash,databaseRevision:actual?.revision||null,databaseEdited:!!actual?.updated_by,status});
  continue;
 }
 const row=await sql`with inserted as (insert into cms_document(id,kind,draft,published,reserved_slug,updated_at,published_at) values(${d._id},${d._type},${json}::jsonb,${json}::jsonb,${d._type==='post'?p.slug:null},${d._updatedAt}::timestamptz,${d.publishedAt||d._createdAt}::timestamptz) on conflict(id) do nothing returning id,revision,draft)
 insert into cms_revision(document_id,revision,snapshot,action) select id,revision,draft,'legacy-import' from inserted returning document_id`;
 imported.push({kind:d._type,id:d._id,inserted:row.length});
}
if(verifyOnly){
 const absent=checks.filter(x=>!sourceIds.has(x.id)).map(x=>({id:x.id,kind:x.kind,status:x.was_imported?(x.published?'legacy-no-longer-published-source':'legacy-retired-in-both'):'cms-owned',databaseEdited:!!x.updated_by}));
 const assetChecks=[];
 for(const m of sourceMedia){
  const [row]=await sql`select id,size,content_type,encode(sha256(bytes),'hex') as checksum,is_public from cms_media where id=${m.id}`;
  assetChecks.push({legacyId:m.legacyId,id:m.id,status:!row?'missing':row.checksum!==m.id||row.size!==m.size||row.content_type!==m.mime?'checksum-or-metadata-differs':!row.is_public?'not-public':'unchanged'});
 }
 const conflicts=manifest.filter(m=>m.status!=='unchanged').length+assetChecks.filter(m=>m.status!=='unchanged').length+absent.filter(m=>m.status==='legacy-no-longer-published-source').length;
 console.log(JSON.stringify({readOnly:true,sourceDocuments:manifest,sourceMedia:assetChecks,recordsOnlyInTarget:absent,conflicts},null,2));
 if(conflicts)process.exitCode=2;
} else {
const counts=await sql`select kind,count(*)::int as count from cms_document where published is not null group by kind order by kind`;
console.log(JSON.stringify({source:records.length,assets:assets.length,migrated:imported.filter(d=>d.inserted).length,counts},null,2));

}
