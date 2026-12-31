import React from 'react';
import {FaHome,FaNewspaper,FaFolder,FaImage,FaAward,FaAd,FaBars,FaEye,FaSignOutAlt,FaPlus,FaChevronRight,FaChevronDown,FaCog,FaUserCircle,FaThLarge,FaCube,FaSyncAlt,FaShieldAlt,FaCheckCircle,FaFileAlt,FaClock,FaArrowRight,FaList} from 'react-icons/fa';
import type {IconType} from 'react-icons';

export type StudioScreen = 'dashboard'|'post'|'category'|'page'|'media'|'prestasi'|'iklan'|'slideshow';
type ContentScreen=Exclude<StudioScreen,'dashboard'>;
type Actor={id:string;name:string;role:'admin'|'editor'|'author'};
type Doc={id:string;kind:ContentScreen;draft:any;published:any;updated_at:string};
type Entry={id:StudioScreen;label:string;icon:IconType;description:string;create?:boolean};
export const entries:Entry[]=[
 {id:'dashboard',label:'Dasbor Utama',icon:FaHome,description:'Ringkasan dan akses cepat'},
 {id:'post',label:'Artikel & berita',icon:FaNewspaper,description:'Kelola berita pesantren',create:true},
 {id:'category',label:'Kategori artikel',icon:FaFolder,description:'Atur topik dan kategori',create:true},
 {id:'page',label:'Halaman situs',icon:FaFileAlt,description:'Profil, kontak, dan halaman lainnya',create:true},
 {id:'media',label:'Media',icon:FaImage,description:'Kelola dan unggah gambar'},
 {id:'prestasi',label:'Prestasi santri',icon:FaAward,description:'Publikasi pencapaian santri',create:true},
 {id:'iklan',label:'Banner & iklan',icon:FaAd,description:'Kelola banner di halaman depan',create:true},
 {id:'slideshow',label:'Slideshow',icon:FaThLarge,description:'Kelola tayangan gambar',create:true},
];
export const canAccess=(role:Actor['role'],id:StudioScreen)=>role!=='author'||['dashboard','post','media'].includes(id);
const roleLabel:Record<Actor['role'],string>={admin:'Administrator',editor:'Editor',author:'Penulis'};
export const screenLabel=(s:StudioScreen)=>entries.find(x=>x.id===s)?.label??'Konten';
const dateLabel=(date:string)=>{const d=new Date(date);return Number.isNaN(d.getTime())?'Tidak diketahui':d.toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Jakarta'})+' WIB'};

export function StudioShell({actor,screen,title,subtitle,mobile,collapsed,groups,setMobile,setCollapsed,toggleGroup,navigate,logout,refresh,busy,actions,children}:{
 actor:Actor;screen:StudioScreen;title:string;subtitle?:string;mobile:boolean;collapsed:boolean;groups:Record<string,boolean>;
 setMobile:(v:boolean)=>void;setCollapsed:(v:boolean)=>void;toggleGroup:(id:string)=>void;
 navigate:(id:StudioScreen,create?:boolean,doc?:Doc,status?:'all'|'live'|'draft')=>void;logout:()=>void;refresh:()=>void;busy:boolean;actions?:React.ReactNode;children:React.ReactNode
}){
 const section=(key:string,label:string,Icon:IconType,ids:StudioScreen[])=>{
  const visible=entries.filter(e=>ids.includes(e.id)&&canAccess(actor.role,e.id));
  if(!visible.length)return null;
  return <div className="studio-nav-group">
   <button className={'nav-group '+(visible.some(x=>x.id===screen)?'group-active':'')} type="button" onClick={()=>collapsed?setCollapsed(false):toggleGroup(key)} aria-expanded={!collapsed&&!!groups[key]} title={label}><Icon/><span>{label}</span>{groups[key]?<FaChevronDown className="nav-chevron"/>:<FaChevronRight className="nav-chevron"/>}</button>
   {!collapsed&&groups[key]&&<div className="nav-children">{visible.map(e=><button key={e.id} type="button" title={e.label} aria-current={screen===e.id?'page':undefined} className={screen===e.id?'active':''} onClick={()=>navigate(e.id)}><e.icon/><span>{e.label}</span></button>)}</div>}
  </div>
 };
 return <div className={'studio '+(collapsed?'rail-collapsed':'')}>
  <header className="studio-header">
    <button className="studio-brand" type="button" onClick={()=>navigate('dashboard')} title="Dasbor utama"><img src="/images/pondokku-studio-logo.png" alt="" width={38} height={38}/><span>Pondokku <b>Studio</b></span></button>
    <button className="studio-toggle" type="button" aria-label="Tampilkan atau sembunyikan menu" aria-expanded={mobile||!collapsed} onClick={()=>{if(window.matchMedia('(max-width: 700px)').matches){setCollapsed(false);setMobile(!mobile)}else setCollapsed(!collapsed)}}><FaBars/></button>
    <div className="studio-heading"><FaHome/><span>{screenLabel(screen)}</span></div>
    <div className="studio-header-right">
      <span className="secure-tag"><FaShieldAlt/> Akses redaksi</span>
      <a className="header-control" href="/" target="_blank" rel="noopener"><FaEye/><span>Lihat website</span></a>
      <details className="studio-user"><summary><FaUserCircle/><span>{actor.name}</span><FaChevronDown className="user-chevron"/></summary><div className="studio-user-menu"><strong>{actor.name}</strong><span>{roleLabel[actor.role]??'Redaksi'}</span><button type="button" onClick={logout}><FaSignOutAlt/> Keluar</button></div></details>
    </div>
  </header>
  {mobile&&<button className="studio-overlay" type="button" onClick={()=>setMobile(false)} aria-label="Tutup menu"/>}
  <aside className={'rail '+(mobile?'open':'')} aria-label="Navigasi CMS">
    <div className="rail-label"><FaList/><span>MENU UTAMA</span></div>
    <button className={'nav-group '+(screen==='dashboard'?'active':'')} aria-current={screen==='dashboard'?'page':undefined} title="Dasbor Utama" type="button" onClick={()=>navigate('dashboard')}><FaHome/><span>Dasbor Utama</span></button>
    {section('content','Konten',FaNewspaper,['post','category','page','media'])}
    {section('components','Komponen',FaCube,['prestasi','iklan','slideshow'])}
    <div className="studio-nav-group">
      <button className="nav-group" type="button" title="Sistem" aria-expanded={!collapsed&&!!groups.system} onClick={()=>collapsed?setCollapsed(false):toggleGroup('system')}><FaCog/><span>Sistem</span>{groups.system?<FaChevronDown className="nav-chevron"/>:<FaChevronRight className="nav-chevron"/>}</button>
      {!collapsed&&groups.system&&<div className="nav-children"><button type="button" disabled={busy} onClick={refresh}><FaSyncAlt/><span>Muat ulang data</span></button><a href="/" target="_blank" rel="noopener"><FaEye/><span>Lihat website</span></a></div>}
    </div>
    <div className="rail-footer"><FaShieldAlt/><span>{roleLabel[actor.role]??'Redaksi'}<small>Pondokku Studio</small></span></div>
  </aside>
  <main className="workspace">
    <div className="studio-page-header"><div><div className="studio-breadcrumb"><button onClick={()=>navigate('dashboard')} type="button">Dasbor Utama</button>{screen!=='dashboard'&&<><FaChevronRight/><span>{screenLabel(screen)}</span></>}</div><h1>{title}</h1>{subtitle&&<p className="muted">{subtitle}</p>}</div><div className="row page-actions">{actions}</div></div>
    {children}
  </main>
 </div>
}

export function StudioHome({actor,docs,categoryCount,navigate,refresh,busy}:{
 actor:Actor;docs:Doc[];categoryCount:number;navigate:(id:StudioScreen,create?:boolean,doc?:Doc,status?:'all'|'live'|'draft')=>void;refresh:()=>void;busy:boolean
}){
 const articles=docs.filter(d=>d.kind==='post'),published=articles.filter(d=>!!d.published).length;
 const counts:Partial<Record<StudioScreen,number>>={post:articles.length,category:categoryCount,page:docs.filter(d=>d.kind==='page').length,prestasi:docs.filter(d=>d.kind==='prestasi').length,iklan:docs.filter(d=>d.kind==='iklan').length,slideshow:docs.filter(d=>d.kind==='slideshow').length};
 const tile=(item:Entry)=> <div className="studio-tile" key={item.id}><button type="button" className="tile-main" onClick={()=>navigate(item.id)}><item.icon className="tile-icon"/><span className="tile-text"><strong>{item.label}</strong><small>{item.description}</small></span>{counts[item.id]!==undefined&&<span className="tile-count">{counts[item.id]}</span>}</button>{item.create&&<button type="button" className="tile-add" title={'Buat baru: '+item.label} aria-label={'Buat baru: '+item.label} onClick={()=>navigate(item.id,true)}><FaPlus/></button>}</div>;
 const panel=(heading:string,Icon:IconType,children:React.ReactNode)=><section className="studio-panel"><h2><Icon/> <span>{heading}</span></h2><div className="panel-content">{children}</div></section>;
 const visible=(ids:StudioScreen[])=>entries.filter(e=>ids.includes(e.id)&&canAccess(actor.role,e.id));
 const comps=visible(['iklan','slideshow','prestasi']);
 return <div className="joomla-dashboard">
  <div className="dashboard-stats">
   {[['Artikel',articles.length,'post','all'],['Terbit',published,'post','live'],['Draf',articles.length-published,'post','draft'],['Kategori',categoryCount,'category','all']].filter(([, ,id])=>canAccess(actor.role,id as StudioScreen)).map(([name,count,id,filter])=><button type="button" className="dashboard-stat" key={name} onClick={()=>navigate(id as StudioScreen,false,undefined,filter as 'all'|'live'|'draft')}><span>{name}</span><b>{count}</b><FaArrowRight/></button>)}
  </div>
  <div className="dashboard-columns">
   <div className="dashboard-column">
    {panel('Situs',FaHome,<div className="tile-list">{visible(['post','category','page','media']).map(tile)}</div>)}
    {comps.length>0&&panel('Komponen',FaCube,<div className="tile-list">{comps.map(tile)}</div>)}
   </div>
   <div className="dashboard-column">
    {panel('Sistem',FaCog,<div className="tile-list">
     <a className="studio-tile system-tile" href="/" rel="noopener" target="_blank"><FaEye className="tile-icon"/><span className="tile-text"><strong>Lihat website</strong><small>Buka tampilan publik di tab baru</small></span><FaArrowRight/></a>
     <button type="button" className="studio-tile system-tile" disabled={busy} onClick={refresh}><FaSyncAlt className="tile-icon"/><span className="tile-text"><strong>Muat ulang data</strong><small>Ambil konten terbaru dari database</small></span><FaArrowRight/></button>
     <div className="studio-tile system-tile"><FaUserCircle className="tile-icon"/><span className="tile-text"><strong>{roleLabel[actor.role]??'Redaksi'}</strong><small>{actor.name} · sesi aktif</small></span></div>
    </div>)}
    {panel('Notifikasi',FaShieldAlt,<div className="tile-list">
     <div className="studio-tile notice-tile"><FaCheckCircle className="tile-icon"/><span className="tile-text"><strong>Akses CMS terautentikasi</strong><small>Anda masuk dengan akun redaksi.</small></span></div>
     <button type="button" className={'studio-tile notice-tile '+(articles.length-published?'notice-wait':'')} onClick={()=>navigate('post',false,undefined,'draft')}><FaClock className="tile-icon"/><span className="tile-text"><strong>{articles.length-published?articles.length-published+' artikel belum terbit':'Tidak ada artikel belum terbit'}</strong><small>Periksa daftar artikel redaksi</small></span></button>
    </div>)}
    {panel('Aktivitas konten terbaru',FaClock,<div className="recent-list">{docs.length?docs.filter(d=>canAccess(actor.role,d.kind)).slice(0,8).map(d=><button type="button" key={d.id} className="recent-row" onClick={()=>navigate(d.kind,false,d)}><div><strong>{d.draft?.title||d.draft?.jenisLomba||'Tanpa judul'}</strong><small>{screenLabel(d.kind)} · {d.published?'Terbit':'Draf'}</small></div><time>{dateLabel(d.updated_at)}</time></button>):<p className="muted empty">Belum ada aktivitas konten.</p>}</div>)}
   </div>
  </div>
 </div>
}
