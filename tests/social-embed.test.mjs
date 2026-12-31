import test from 'node:test';
import assert from 'node:assert/strict';
import {parseSocialEmbed,getYoutubeId} from '../src/lib/social-embed.ts';
import {validateDoc} from '../src/lib/validate.ts';
const videoId='QaDemo_1234'; // synthetic, not a request to play content
const code='QaExampleCode';
const youtube='https://www.youtube.com/watch?v='+videoId+'&si=tracking';
const instagram='https://www.instagram.com/reel/'+code+'/?igsh=tracking';
test('normalizes YouTube watch, share, Shorts and embed URLs onto known origins',()=>{
 for(const url of [youtube,'https://youtu.be/'+videoId,'https://m.youtube.com/watch?v='+videoId,'http://youtube.com/watch?v='+videoId,'https://www.youtube.com/shorts/'+videoId,'https://www.youtube-nocookie.com/embed/'+videoId]){
  const e=parseSocialEmbed(url);assert.equal(e.provider,'youtube');assert.equal(e.id,videoId);assert.equal(e.embedUrl,'https://www.youtube-nocookie.com/embed/'+videoId+'?playsinline=1');assert.equal(getYoutubeId(url),videoId);
 }
 assert.equal(parseSocialEmbed('https://www.youtube.com/shorts/'+videoId).kind,'shorts');
});
test('normalizes Instagram post and Reel URLs without tracking strings',()=>{
 for(const route of ['p','reel','reels','tv']) {
  const e=parseSocialEmbed('https://www.instagram.com/'+route+'/'+code+'/?igsh=tracking');
  assert.equal(e.provider,'instagram');assert.equal(e.id,code);assert.ok(e.embedUrl.startsWith('https://www.instagram.com/'));assert.ok(e.embedUrl.endsWith('/embed/'));assert.ok(!e.embedUrl.includes('?'));
 }
 assert.equal(parseSocialEmbed(instagram).kind,'reel');
});
test('reject raw embed HTML, malicious or unsupported URLs and credentials',()=>{
 for(const url of ['<iframe src="https://www.youtube.com/embed/'+videoId+'"></iframe>','javascript:alert(1)','https://instagram.com.evil.test/p/'+code,'https://evil.test/p/'+code,'https://www.instagram.com@evil.test/p/'+code,'https://user:pass@www.instagram.com/p/'+code,'https://www.instagram.com/stories/example/123','https://youtu.be/'+videoId+'/extra','https://youtube.com/watch?v=x','https://www.youtube.com:444/watch?v='+videoId,'https://www.instagram.com/p/%3Cscript%3E/']) assert.equal(parseSocialEmbed(url),null,url);
});
test('validate multiple ordered social blocks on publish, allow a blank draft but reject blank publish',()=>{
 const raw={title:'QA',slug:'qa',categoryId:'cat',body:[{_type:'socialEmbed',_key:'one',url:youtube,caption:'Video contoh'},{_type:'socialEmbed',_key:'two',url:instagram,caption:'Foto contoh'}]};
 const post=validateDoc('post',raw,true);
 assert.deepEqual(post.body.map(b=>b._key),['one','two']);assert.equal(post.body[0].url,'https://www.youtube.com/watch?v='+videoId);assert.equal(post.body[1].url,'https://www.instagram.com/reel/'+code+'/');assert.equal(post.body[1].caption,'Foto contoh');
 const missing={...raw,body:[{_type:'socialEmbed',_key:'one',url:''}]};
 assert.equal(validateDoc('post',missing,false).body[0].url,'');
 assert.throws(()=>validateDoc('post',missing,true),/Sematan/);
 assert.throws(()=>validateDoc('post',{...raw,body:[{_type:'socialEmbed',url:'https://evil.test/'}]},false),/Sematan/);
});
test('legacy featured YouTube continues to publish without body and invalid URL is rejected',()=>{
 const raw={title:'QA video',slug:'qa-video',categoryId:'cat',body:[],youtubeUrl:youtube};
 assert.equal(validateDoc('post',raw,true).youtubeUrl,'https://www.youtube.com/watch?v='+videoId);
 assert.throws(()=>validateDoc('post',{...raw,youtubeUrl:instagram},true),/YouTube/);
});
