/** Integration test. Uses temp tables copying actual schema; never writes actual cms_document. */
import assert from 'node:assert/strict';
import {neon} from '@neondatabase/serverless';
if(!process.env.DATABASE_URL)throw Error('Preview DATABASE_URL required');
const sql=neon(process.env.DATABASE_URL);
const table=sql`create temp table qa_slug_test (like cms_document including all) on commit drop`;
const trigger=sql`create trigger qa_slug_test_trigger before update on qa_slug_test for each row execute function cms_keep_reserved_slug()`;
const inserted=sql`insert into qa_slug_test (id,kind,draft,published,reserved_slug) values ('qa-one','post','{"slug":"announcement","title":"one"}','{"slug":"announcement","title":"one"}','announcement')`;
const withdrawn=sql`update qa_slug_test set published=null where id='qa-one'`;
let rows=await sql.transaction([table,trigger,inserted,withdrawn,sql`update qa_slug_test set draft='{"slug":"announcement","title":"corrected"}',published='{"slug":"announcement","title":"corrected"}' where id='qa-one'`,sql`select reserved_slug,published->>'title' as title from qa_slug_test`]);
assert.deepEqual(rows.at(-1),[{reserved_slug:'announcement',title:'corrected'}]);
console.log('PASS: correction and republish at original URL');
for(const [name,query,code] of [
 ['duplicate withdrawn URL',sql`insert into qa_slug_test(id,kind,draft,published,reserved_slug) values('qa-two','post','{"slug":"announcement"}','{"slug":"announcement"}','announcement')`,'23505'],
 ['change original draft slug',sql`update qa_slug_test set draft='{"slug":"different"}' where id='qa-one'`,'23514'],
 ['directly change reservation',sql`update qa_slug_test set reserved_slug='different',draft='{"slug":"different"}' where id='qa-one'`,'23514'],
 ['publish without reservation',sql`insert into qa_slug_test(id,kind,draft,published) values('qa-two','post','{"slug":"unreserved"}','{"slug":"unreserved"}')`,'23514']
]){
 let error;try{await sql.transaction([table,trigger,inserted,withdrawn,query]);}catch(e){error=e;}
 assert.equal(error?.code,code,name);console.log('PASS: '+name);
}
rows=await sql`select count(*)::int as count from cms_document where kind='post' and published is not null and reserved_slug=published->>'slug'`;
assert.ok(rows[0].count>=3);
console.log('PASS: imported URL reservations present');
