import {PortableText,type PortableTextComponents} from '@portabletext/react';
import {urlFor} from '../lib/media';
import SocialEmbed from '../components/SocialEmbed';
import {safeLink} from '../lib/validate';
const components:PortableTextComponents={
 types:{socialEmbed:({value})=><SocialEmbed url={value.url} caption={value.caption}/>,image:({value})=>{try{return <figure className="my-6"><img src={urlFor(value).url()} alt={value.alt||''} className="w-full rounded-xl"/>{value.caption&&<figcaption className="text-gray-500 text-xs text-center">{value.caption}</figcaption>}</figure>}catch{return null}}},
 marks:{link:({children,value})=>{const href=safeLink(value?.href);return href?<a href={href} target={href.startsWith('/')?undefined:'_blank'} rel="noopener noreferrer" className="text-blue-700 underline">{children}</a>:<>{children}</>}},
 block:{normal:({children})=><p className="mb-4 leading-relaxed">{children}</p>,h1:({children})=><h2 className="text-xl font-bold my-4">{children}</h2>,h2:({children})=><h2 className="text-xl font-bold my-4">{children}</h2>,h3:({children})=><h3 className="text-lg font-bold my-4">{children}</h3>}
};
export default function CmsPage({page}:any){return <div className="w-full max-w-[1200px] mx-auto px-4 font-sans text-gray-800 mt-6 min-h-screen"><div className="w-full bg-gradient-to-r from-[#0066ad] to-[#004b80] py-12 text-white text-center rounded-xl shadow-xs"><h1 className="text-2xl md:text-3xl font-extrabold">{page.title}</h1></div><div className="max-w-[800px] mx-auto py-10 leading-relaxed"><PortableText value={page.body||[]} components={components}/></div></div>}
