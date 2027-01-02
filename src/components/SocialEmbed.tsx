import {parseSocialEmbed} from '../lib/social-embed';
/** No arbitrary embed HTML or third-party scripts in the parent page. */
export default function SocialEmbed({url,caption,title,preview=false,featured=false}:{url:unknown;caption?:string;title?:string;preview?:boolean;featured?:boolean}){
 const m=parseSocialEmbed(url);
 if(!m)return preview?<div role="status" style={{padding:12,border:'1px dashed #cbdada',borderRadius:6,color:'#775d31'}}>Tempel URL YouTube atau Instagram yang valid.</div>:null;
 const provider=m.provider==='youtube'?'YouTube':'Instagram',description=title||provider+(m.kind==='shorts'?' Shorts':m.kind==='reel'?' Reel':'');
 // Show the editor a compact preview of the player rather than loading external media during typing.
 if(preview)return <div style={{padding:'14px',border:'1px solid #cbdada',borderRadius:6,background:'#f3f8f8'}}><strong>{provider}{m.kind==='shorts'?' Shorts':m.kind==='reel'?' Reel':''}</strong><div style={{fontSize:12,overflowWrap:'anywhere',marginTop:6}}><a href={m.url} target="_blank" rel="noopener noreferrer">Buka konten asli</a></div>{caption&&<p style={{margin:'8px 0 0',fontSize:12}}>{caption}</p>}<small style={{display:'block',marginTop:5,color:'#587477'}}>Pemutar sematan akan ditampilkan di halaman artikel.</small></div>;
 const youtube=m.provider==='youtube',vertical=m.kind==='shorts'&&!featured;
 return <figure style={{margin:featured?'0':'24px auto',maxWidth:youtube?(vertical?'360px':'100%'):'540px',width:'100%',minWidth:0}}>
  <div style={{width:'100%',position:'relative',overflow:'hidden',borderRadius:8,background:youtube?'#000':'#f5f5f5',...(youtube?{aspectRatio:vertical?'9 / 16':'16 / 9',minHeight:'200px'}:{height:m.kind==='reel'?'640px':'530px',border:'1px solid #e3e5e5'})}}>
   <iframe title={description} src={m.embedUrl} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow={youtube?'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen':'fullscreen; encrypted-media; picture-in-picture'} allowFullScreen sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox" style={{display:'block',width:'100%',height:'100%',border:0}} />
  </div>
  <figcaption style={{fontSize:12,lineHeight:1.5,color:'#52666c',paddingTop:8,overflowWrap:'anywhere'}}>{caption&&<span style={{display:'block',marginBottom:4}}>{caption}</span>}<a href={m.url} rel="noopener noreferrer" target="_blank" style={{color:'#166997',textDecoration:'underline'}}>Buka di {provider}</a> <span>jika pemutar tidak tersedia.</span></figcaption>
 </figure>
}
