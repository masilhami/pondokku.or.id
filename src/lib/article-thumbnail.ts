import {urlFor} from './media.ts';
import {getYoutubeId} from './social-embed.ts';

type ThumbnailPost = {mainImage?: unknown; youtubeUrl?: unknown; body?: unknown};

export function articleYoutubeId(post:ThumbnailPost):string|null {
 const featured=getYoutubeId(post.youtubeUrl);
 if(featured)return featured;
 if(Array.isArray(post.body)) {
  for(const block of post.body) {
   if(block?._type==='socialEmbed') {
    const id=getYoutubeId(block.url);
    if(id)return id;
   }
  }
 }
 return null;
}

// Prefer the editor's actual image, then the video provider's own thumbnail.
export function articleThumbnail(post:ThumbnailPost):string|null {
 const candidates=[post.mainImage,...(Array.isArray(post.body)?post.body.filter(b=>b?._type==='image'):[])];
 for(const image of candidates) {
  if(!image)continue;
  try {return urlFor(image).url();} catch {}
 }
 const id=articleYoutubeId(post);
 return id?'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg':null;
}
