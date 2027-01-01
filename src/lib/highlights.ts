type Post={slug:string;categoryId?:string};
export function chooseHighlights<T extends Post>(posts:T[],preferred?:string,limit=5):T[]{
 const picked:T[]=[];const seen=new Set<string>();
 const add=(post:T)=>{if(!post.slug||seen.has(post.slug)||picked.length>=limit)return;seen.add(post.slug);picked.push(post)};
 if(preferred)posts.filter(post=>post.categoryId===preferred).slice(0,2).forEach(add);
 posts.forEach(add);
 return picked;
}
export function nextHighlight(index:number,count:number,delta=1):number{
 return count>0?((index+delta)%count+count)%count:0;
}
