/** Test the actual prebuilt Worker with synthetic bindings and no production network. */
import assert from 'node:assert/strict';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import path from 'node:path';
import fs from 'node:fs';
const base=path.resolve('.cloudflare/output/v1/workers/default');
const config=JSON.parse(fs.readFileSync(base+'/worker.config.json','utf8'));
assert.equal(config.name,'pondokku-astro-preview');
const files=fs.readdirSync(base+'/bundle',{recursive:true}).filter(f=>f.endsWith('.mjs'));
const modules=['entry.mjs',...files.filter(f=>f!=='entry.mjs')].map(f=>({type:'ESModule',path:base+'/bundle/'+f}));
const mf=new Miniflare(convertV4MiniflareOptions({
 compatibilityDate:config.compatibilityDate, compatibilityFlags:config.compatibilityFlags, modules,modulesRoot:base+'/bundle',
 bindings:{NEON_AUTH_BASE_URL:'https://example.invalid/auth',NEON_AUTH_JWKS_URL:'https://example.invalid/jwks',DATABASE_URL:'postgresql://fake:fake@example.invalid/fake'},
 serviceBindings:{ASSETS:()=>new Response('Not found',{status:404})}
}));
try{
 for(const [host,indexable] of [['pondokku-astro-preview.example.workers.dev',false],['www.pondokku.or.id',true]]){
  const robots=await mf.dispatchFetch('https://'+host+'/robots.txt');
  assert.equal(robots.status,200);assert.equal((await robots.text()).includes('Sitemap: https://www.pondokku.or.id/sitemap.xml'),indexable);
  assert.equal(robots.headers.has('X-Robots-Tag'),!indexable);
  if(!indexable)assert.equal(robots.headers.get('X-Robots-Tag'),'noindex, nofollow');
  const admin=await mf.dispatchFetch('https://'+host+'/admin');
  assert.equal(admin.status,200);assert.match(await admin.text(),/noindex,nofollow/);
  console.log('PASS actual Worker '+host+': robots, admin');
 }
 const apex=await mf.dispatchFetch('https://pondokku.or.id/blog/berita?from=lama',{redirect:'manual'});
 assert.equal(apex.status,308);assert.equal(apex.headers.get('Location'),'https://www.pondokku.or.id/blog/berita?from=lama');
 console.log('PASS apex redirects to canonical www with path and query');
}finally{await mf.dispose();}
