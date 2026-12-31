import {parseSocialEmbed} from './social-embed.ts';
export class ValidationError extends Error {}
export const kinds=['post','category','iklan','slideshow','prestasi','page'] as const;
export const safeLink=(v:unknown)=>{if(typeof v!=='string'||!v)return '';if(/^\/(?!\/)[^\s\\]*$/.test(v))return v;try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}};
export const validSlug=(s:unknown)=>typeof s==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)&&s.length<=150;
export const slugify=(s:string)=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,150).replace(/-$/,'');
function string(v:any,max=10000){return typeof v==='string'?v.trim().slice(0,max):''}
function media(v:any){if(!v)return null;const id=v.asset?._ref;if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,120}$/.test(id))throw new ValidationError('Gambar tidak valid.');return {_type:'image',asset:{_ref:id,url:'/media/'+id},alt:string(v.alt,300),caption:string(v.caption,600)};}
export function validateDoc(kind:string,raw:any,publishing=false){
 if(!kinds.includes(kind as any)||!raw||typeof raw!=='object'||Array.isArray(raw))throw new ValidationError('Jenis konten tidak valid.');
 const title=string(raw.title||raw.jenisLomba,300);
 if(!title)throw new ValidationError('Judul wajib diisi.');
 const clean:any={title};
 if(kind==='post'||kind==='page'){
  clean.slug=string(raw.slug,150)||slugify(title);if(!validSlug(clean.slug))throw new ValidationError('Slug belum valid.');
  if(kind==='page'&&!['profil','visi-misi','guru-staf','kontak','redaksi','kebijakan-privasi'].includes(clean.slug))throw new ValidationError('Pilih halaman yang tersedia.');
  clean.categoryId=kind==='post'?string(raw.categoryId,150):'';
  clean.author=string(raw.author,200);clean.editor=string(raw.editor,200);
  const featuredUrl=string(raw.youtubeUrl,2048);
  const featured=featuredUrl?parseSocialEmbed(featuredUrl):null;
  if(featuredUrl&&featured?.provider!=='youtube')throw new ValidationError('Link video utama harus berupa URL video YouTube yang valid.');
  clean.youtubeUrl=featured?.url||'';
  clean.summary=Array.isArray(raw.summary)?raw.summary.filter(x=>typeof x==='string').map(x=>x.slice(0,1000)).slice(0,20):[];
  clean.mainImage=media(raw.mainImage);
  clean.seoTitle=string(raw.seoTitle,100);clean.seoDescription=string(raw.seoDescription,300);
  clean.publishedAt=raw.publishedAt&&Number.isFinite(Date.parse(raw.publishedAt))?new Date(raw.publishedAt).toISOString():null;
  if(publishing&&!clean.publishedAt)clean.publishedAt=new Date().toISOString();
  if(!Array.isArray(raw.body)||raw.body.length>500)throw new ValidationError('Blok isi tidak valid.');
  clean.body=raw.body.map((b:any)=>{
   if(b._type==='socialEmbed'){
    const url=string(b.url,2048), parsed=parseSocialEmbed(url);
    if((url&&!parsed)||(publishing&&!parsed))throw new ValidationError('Sematan harus berupa URL publik YouTube atau Instagram yang valid.');
    return {_type:'socialEmbed',_key:string(b._key,100)||crypto.randomUUID(),url:parsed?.url||'',caption:string(b.caption,600)};
   }
   if(b._type==='image')return {...media(b),_key:string(b._key,100)||crypto.randomUUID()};
   if(b._type!=='block'||!Array.isArray(b.children)||b.children.length>500)throw new ValidationError('Tipe blok tidak dikenal.');
   const defs=(Array.isArray(b.markDefs)?b.markDefs:[]).filter((d:any)=>d._type==='link'&&safeLink(d.href)).map((d:any)=>({_type:'link',_key:string(d._key,100),href:safeLink(d.href)}));
   const allowed=new Set(['strong','em','underline','strike-through','code',...defs.map(d=>d._key)]);
   return {_type:'block',_key:string(b._key,100)||crypto.randomUUID(),style:['normal','h1','h2','h3','h4','blockquote'].includes(b.style)?b.style:'normal',...(b.listItem==='bullet'||b.listItem==='number'?{listItem:b.listItem,level:Math.min(5,Math.max(1,Number(b.level)||1))}:{}),markDefs:defs,children:b.children.map((c:any)=>({_type:'span',_key:string(c._key,100)||crypto.randomUUID(),text:typeof c.text==='string'?c.text.slice(0,30000):'',marks:Array.isArray(c.marks)?c.marks.filter((m:any)=>allowed.has(m)):[]}))};
  });
  if(publishing&&kind==='post'&&!clean.categoryId)throw new ValidationError('Pilih kategori.');
  if(publishing&&!clean.body.some(b=>b._type==='image'||(b._type==='socialEmbed'&&parseSocialEmbed(b.url))||b.children?.some(c=>c.text))&&!clean.youtubeUrl)throw new ValidationError('Isi artikel belum diisi.');
 }else if(kind==='category'){clean.isHighlight=!!raw.isHighlight;}
 else if(kind==='iklan'||kind==='slideshow'){
  clean.image=media(raw.image);clean.linkUrl=safeLink(raw.linkUrl);clean.isActive=raw.isActive!==false;
  if(kind==='iklan'){if(!['mid-banner','left-sidebar','right-sidebar','right-sidebar-large'].includes(raw.placement))throw new ValidationError('Posisi iklan tidak valid.');clean.placement=raw.placement;}
  else clean.order=Math.max(0,Math.min(10000,Number(raw.order)||0));
  if(publishing&&!clean.image)throw new ValidationError('Pilih gambar.');
 }else if(kind==='prestasi'){
  clean.jenisLomba=title;clean.juaraLomba=string(raw.juaraLomba,200);clean.namaSiswa=string(raw.namaSiswa,200);clean.tanggalLomba=string(raw.tanggalLomba,10);clean.foto=media(raw.foto);clean.deskripsi=string(raw.deskripsi,3000);
  if(publishing&&(!clean.juaraLomba||!clean.namaSiswa||!/^\d{4}-\d{2}-\d{2}$/.test(clean.tanggalLomba)))throw new ValidationError('Isi juara, nama santri, dan tanggal lomba.');
 }
 return clean;
}
export function mediaIds(value:any):string[]{const ids=new Set<string>();function visit(x:any){if(!x||typeof x!=='object')return;if(x.asset?._ref)ids.add(x.asset._ref);for(const v of Object.values(x))visit(v);}visit(value);return [...ids];}
