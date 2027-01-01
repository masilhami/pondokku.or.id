import test from 'node:test';
import assert from 'node:assert/strict';
import {pageSeo,structuredData,homeTitle,siteUrl,editorialSnippet} from '../src/lib/seo.ts';
test('indexable pages have specific unique descriptions and titles without repeated brand',()=>{
 const pages=['/','/profil','/profil/visi-misi','/guru-staf','/prestasi','/kontak','/galeri','/agenda'];
 const desc=pages.map(path=>pageSeo(path,path==='/'?homeTitle:'Page').description);
 assert.equal(new Set(desc).size,pages.length);
 assert.ok(desc.every(v=>v.length>60&&v.length<170));
 assert.equal(pageSeo('/','Pondok Pesantren Khoiro Ummah Salem Brebes').fullTitle,'Pondok Pesantren Khoiro Ummah Salem Brebes');
});
test('published CMS SEO settings are respected and blank values fall back',()=>{
 assert.equal(pageSeo('/profil','Profil',{seoTitle:'Profil Resmi',seoDescription:'Deskripsi dari CMS'}).title,'Profil Resmi');
 assert.equal(pageSeo('/profil','Profil',{seoDescription:'Deskripsi dari CMS'}).description,'Deskripsi dari CMS');
 assert.equal(pageSeo('/profil','Profil',{seoDescription:'   '}).description,pageSeo('/profil','Profil').description);
});
test('educational organization, website and article entities share stable IDs and real publication date',()=>{
 const g=structuredData({title:'Test',description:'Deskripsi',image:siteUrl+'/images/banner-og.jpg',canonical:siteUrl+'/blog/test',article:true,author:'Redaksi Pondokku',publishedAt:'2027-01-02T02:00:00Z'})['@graph'];
 const org=g.find(x=>x['@type']==='EducationalOrganization'),a=g.find(x=>x['@type']==='Article');
 assert.equal(org.address.streetAddress,'Bentar, Salem');assert.equal(a.publisher['@id'],org['@id']);assert.equal(a.author['@type'],'Organization');assert.equal(a.datePublished,'2027-01-02T02:00:00.000Z');
 assert.equal(g.find(x=>x['@type']==='BreadcrumbList').itemListElement[1].item,siteUrl+'/blog/test');
});
test('omit unknown author/date instead of inventing them',()=>{
 const a=structuredData({title:'Test',description:'Deskripsi',image:siteUrl+'/images/banner-og.jpg',canonical:siteUrl+'/blog/test',article:true,publishedAt:'invalid'})['@graph'].find(x=>x['@type']==='Article');
 assert.equal(a.author,undefined);assert.equal(a.datePublished,undefined);
});

test('metadata snippets break at word boundaries and preserve short authored text',()=>{
 assert.equal(editorialSnippet('  Kalimat   singkat.  '),'Kalimat singkat.');
 const source='Pendidikan yang baik membantu keluarga dan masyarakat untuk belajar bersama dan saling mendukung dalam kehidupan sehari-hari di lingkungan pesantren yang aman.';
 const result=editorialSnippet(source,70);assert.ok(result.length<=70);assert.equal(result.at(-1),'…');assert.ok(source.startsWith(result.slice(0,-1)+' '));
});
