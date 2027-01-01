import { db } from './db';
import {chooseHighlights} from './highlights';
export async function loadSite() {
 const rows=await db()`select id,kind,published from cms_document where published is not null order by updated_at desc,id`;
 const docs=rows.map(r=>({...r.published,_id:r.id,kind:r.kind}));
 const categories=docs.filter(d=>d.kind==='category');
 const posts=docs.filter(d=>d.kind==='post' && typeof d.slug==='string' && d.slug).map(d=>{
  const cat=categories.find(c=>c._id===d.categoryId);
  return {...d,category:cat,categoryTitle:cat?.title||'',excerpt:(d.summary||[]).join(' ')||textOf(d.body).slice(0,220)}
 }).sort((a,b)=>(Date.parse(b.publishedAt)||0)-(Date.parse(a.publishedAt)||0)||a._id.localeCompare(b._id));
 const cat=categories.find(d=>d.isHighlight);
 const highlight={...(cat||{title:'Topik Pilihan'}),posts:chooseHighlights(posts,cat?._id)};
 const ad=(placement:string)=>docs.find(d=>d.kind==='iklan'&&d.placement===placement&&d.isActive!==false)||null;
 const slides=docs.filter(d=>d.kind==='slideshow'&&d.isActive===true).sort((a,b)=>(a.order??999999)-(b.order??999999));
 const achievements=docs.filter(d=>d.kind==='prestasi').sort((a,b)=>(b.tanggalLomba||'').localeCompare(a.tanggalLomba||''));
 return {posts,categories,highlight,slides,achievements,pages:docs.filter(d=>d.kind==="page"),leftAd:ad('left-sidebar'),rightAd:ad('right-sidebar-large'),midBanner:ad('mid-banner')};
}
export function textOf(body:any) {return Array.isArray(body)?body.flatMap(b=>b._type==='socialEmbed'?[b.caption||'']:(b.children||[]).map(c=>c.text||'')).join(' '):'';}
export function searchPosts(posts:any[],query:string,category:string) {
 const normalize=(v:any)=>String(v||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const terms=normalize(query).split(' ').filter(Boolean);const c=normalize(category);
 return posts.filter(p=>(!c||normalize(p.categoryTitle).includes(c))&&terms.every(w=>normalize([p.title,p.author,p.categoryTitle,p.excerpt,textOf(p.body)].join(' ')).includes(w)));
}
