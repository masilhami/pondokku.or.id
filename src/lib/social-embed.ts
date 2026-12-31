export type SocialEmbed = {
 provider:'youtube'|'instagram';
 kind:'video'|'shorts'|'post'|'reel';
 id:string;
 url:string;
 embedUrl:string;
};
const youtubeHosts=new Set(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com']);
const instagramHosts=new Set(['instagram.com','www.instagram.com','m.instagram.com']);
/** Treat submitted links as data, not HTML. Only reconstruct URLs on known provider origins. */
export function parseSocialEmbed(raw:unknown):SocialEmbed|null {
 if(typeof raw!=='string'||raw.length>2048)return null;
 try {
  const u=new URL(raw.trim());
  if(!['https:','http:'].includes(u.protocol)||u.username||u.password||u.port)return null;
  const host=u.hostname.toLowerCase(),parts=u.pathname.split('/').filter(Boolean);
  let id:string|null=null;
  if(host==='youtu.be'||host==='www.youtu.be'||youtubeHosts.has(host)){
   const shorts=parts[0]==='shorts';
   if(host==='youtu.be'||host==='www.youtu.be'){if(parts.length===1)id=parts[0];}
   else if(parts.length===1&&parts[0]==='watch')id=u.searchParams.get('v');
   else if(parts.length===2&&['embed','shorts','live','v'].includes(parts[0]))id=parts[1];
   if(!id||!/^[A-Za-z0-9_-]{11}$/.test(id))return null;
   return {provider:'youtube',kind:shorts?'shorts':'video',id,url:shorts?'https://www.youtube.com/shorts/'+id:'https://www.youtube.com/watch?v='+id,embedUrl:'https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1'};
  }
  if(instagramHosts.has(host)){
   if(parts.length!==2&&!(parts.length===3&&parts[2]==='embed'))return null;
   const route=parts[0],code=parts[1];
   if(!['p','reel','reels','tv'].includes(route)||!/^[A-Za-z0-9_-]{3,64}$/.test(code))return null;
   const kind=route==='reel'||route==='reels'?'reel':'post';
   const canonicalRoute=route==='reels'?'reel':route;
   const url='https://www.instagram.com/'+canonicalRoute+'/'+code+'/';
   return {provider:'instagram',kind,id:code,url,embedUrl:url+'embed/'};
  }
 }catch{}
 return null;
}
export function getYoutubeId(value:unknown):string|null {
 const p=parseSocialEmbed(value);
 return p?.provider==='youtube'?p.id:null;
}
