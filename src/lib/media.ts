// Images are owned by Pondokku; URLs are generated only for local migrated/uploaded media.
export function urlFor(source:any) {
 let value = source?.asset?.url || source?.url || '';
 if(typeof value !== 'string'||!/^\/(media|images)\/[a-zA-Z0-9._/-]+$/.test(value)||value.includes('..')) throw new Error('Invalid image');
 const builder={width:(_:number)=>builder,height:(_:number)=>builder,fit:(_:string)=>builder,auto:(_:string)=>builder,format:(_:string)=>builder,quality:(_:number)=>builder,url:()=>value}; return builder;
}
