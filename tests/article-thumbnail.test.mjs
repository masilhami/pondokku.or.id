import test from 'node:test';
import assert from 'node:assert/strict';
import {articleThumbnail,articleYoutubeId} from '../src/lib/article-thumbnail.ts';
const id='QaDemo_1234',url='https://www.youtube.com/shorts/'+id,thumb='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
const image={asset:{_ref:'abc',url:'/media/abc'}};
test('video-only article gets actual thumbnail from watch, Shorts, share and embed URLs',()=>{
 for(const youtubeUrl of [url,'https://youtu.be/'+id,'https://youtube.com/watch?v='+id,'https://youtube-nocookie.com/embed/'+id])assert.equal(articleThumbnail({youtubeUrl}),thumb);
});
test('editor cover beats video, body photo beats fallback, inline YouTube works',()=>{
 assert.equal(articleThumbnail({mainImage:image,youtubeUrl:url}),'/media/abc');
 assert.equal(articleThumbnail({body:[{_type:'image',...image}],youtubeUrl:url}),'/media/abc');
 assert.equal(articleThumbnail({body:[{_type:'socialEmbed',url:'https://instagram.com/p/Example123/'},{_type:'socialEmbed',url}]}),thumb);
 assert.equal(articleYoutubeId({body:[{_type:'socialEmbed',url}]}),id);
});
test('malformed image or spoofed video cannot introduce arbitrary URL, absent media stays absent',()=>{
 assert.equal(articleThumbnail({mainImage:{asset:{url:'https://evil.test/a.jpg'}},youtubeUrl:url}),thumb);
 assert.equal(articleThumbnail({youtubeUrl:'https://evil.test/shorts/'+id}),null);
 assert.equal(articleThumbnail({}),null);
});
