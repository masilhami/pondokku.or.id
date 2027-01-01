export const siteUrl='https://www.pondokku.or.id';
export const schoolName='Pondok Pesantren Khoiro Ummah';
export const homeTitle='Pondok Pesantren Khoiro Ummah Salem Brebes - Portal Resmi';
const descriptions:Record<string,string>={
 '/':'Portal resmi Pondok Pesantren Khoiro Ummah di Bentar, Salem, Brebes. Baca berita, artikel pendidikan Islam dan informasi pendaftaran santri baru.',
 '/profil':'Kenali profil Pondok Pesantren Khoiro Ummah di Desa Bentar, Salem, Kabupaten Brebes, serta identitas dan arah pendidikan pesantren.',
 '/profil/visi-misi':'Baca visi dan misi Pondok Pesantren Khoiro Ummah di Salem, Brebes, untuk memahami tujuan pendidikan dan pembinaan karakter santri.',
 '/guru-staf':'Informasi dewan guru, ustaz dan pengasuh Pondok Pesantren Khoiro Ummah di Bentar, Salem. Daftar pengajar tersedia setelah dipublikasikan.',
 '/prestasi':'Halaman prestasi santri Pondok Pesantren Khoiro Ummah, Salem, Brebes. Temukan kabar penghargaan dan pencapaian yang telah dipublikasikan.',
 '/kontak':'Alamat Pondok Pesantren Khoiro Ummah di Bentar, Salem, Brebes, Jawa Tengah. Hubungi panitia pendaftaran santri baru melalui kontak resmi.',
 '/galeri':'Jelajahi galeri artikel, foto dan video kegiatan santri Pondok Pesantren Khoiro Ummah, Salem, Brebes.',
 '/agenda':'Informasi agenda dan kegiatan Pondok Pesantren Khoiro Ummah di Salem, Brebes. Periksa pengumuman terbaru yang telah dipublikasikan.',
 '/redaksi':'Informasi redaksi portal Pondokku dan publikasi resmi Pondok Pesantren Khoiro Ummah.',
 '/kebijakan-privasi':'Informasi privasi pengunjung portal Pondokku, penggunaan layanan tersemat, serta akses dan kontak pengelola.',
 '/search':'Cari berita, artikel, kajian dan informasi kegiatan Pondok Pesantren Khoiro Ummah di portal Pondokku.'
};
function clean(value:unknown):string{return typeof value==='string'?value.trim().replace(/\s+/g,' '):'';}
export function editorialSnippet(value:unknown, max=160){
 const text=clean(value);
 if(text.length<=max)return text;
 const cut=text.slice(0,max-1);
 const boundary=cut.lastIndexOf(' ');
 return (boundary>max/2?cut.slice(0,boundary):cut).trimEnd()+'…';
}
export function pageSeo(path:string, title:string, page?:{seoTitle?:unknown;seoDescription?:unknown}, explicitDescription?:string){
 const baseTitle=clean(page?.seoTitle)||clean(title)||homeTitle;
 const description=clean(explicitDescription)||clean(page?.seoDescription)||descriptions[path]||descriptions['/'];
 // Do not repeat the brand when an editor already supplies it.
 const fullTitle=baseTitle===homeTitle||/(?:pondok pesantren|ponpes) khoiro ummah/i.test(baseTitle)?baseTitle:baseTitle+' | Ponpes Khoiro Ummah';
 return {title:baseTitle,fullTitle,description};
}
type SchemaOptions={title:string;description:string;image:string;canonical:string;article?:boolean;author?:string;publishedAt?:string};
export function structuredData(o:SchemaOptions){
 const orgId=siteUrl+'/#organization',siteId=siteUrl+'/#website',pageId=o.canonical+'#webpage';
 const organization={'@type':'EducationalOrganization','@id':orgId,name:schoolName,url:siteUrl+'/',logo:{'@type':'ImageObject',url:siteUrl+'/images/logo-ponpes-960.webp',width:960,height:219},address:{'@type':'PostalAddress',streetAddress:'Bentar, Salem',addressLocality:'Brebes',addressRegion:'Jawa Tengah',addressCountry:'ID'},contactPoint:{'@type':'ContactPoint',contactType:'pendaftaran santri baru',telephone:'+62-818-559-719',availableLanguage:'id'}};
 const website={'@type':'WebSite','@id':siteId,url:siteUrl+'/',name:'Pondokku',alternateName:schoolName,inLanguage:'id-ID',publisher:{'@id':orgId}};
 const webPage={'@type':'WebPage','@id':pageId,url:o.canonical,name:o.title,description:o.description,isPartOf:{'@id':siteId},about:{'@id':orgId},inLanguage:'id-ID'};
 const graph:Record<string,unknown>[]=[organization,website,webPage];
 if(o.article){
  const author=clean(o.author);
  const ts=Date.parse(o.publishedAt||'');
  graph.push({'@type':'Article','@id':o.canonical+'#article',headline:o.title,description:o.description,image:[o.image],mainEntityOfPage:{'@id':pageId},publisher:{'@id':orgId},inLanguage:'id-ID',...(author?{author:{'@type':/^(redaksi|tim redaksi|pondokku)(?:\s|$)/i.test(author)?'Organization':'Person',name:author}}:{}),...(Number.isFinite(ts)?{datePublished:new Date(ts).toISOString()}: {})});
  graph.push({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Beranda',item:siteUrl+'/'},{'@type':'ListItem',position:2,name:o.title,item:o.canonical}]});
 }
 return {'@context':'https://schema.org','@graph':graph};
}
