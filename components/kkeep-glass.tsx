'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import {Home,Gamepad2,MessageCircle,Settings} from 'lucide-react';
import {mountGlassBackground,GLASS_TINTS} from '@/lib/glass-background.js';

export const colors = [
 ['white','#ffffff'],['red','#ff6b6b'],['orange','#ff9f43'],['yellow','#f9c22e'],['green','#4cd97b'],['teal','#26d0b8'],['blue','#5aa2ff'],['purple','#b57bff'],['pink','#f472b6']
] as const;
type Theme = typeof colors[number][0];
export type GlassView = 'home'|'games'|'chat'|'settings';
type Preferences = {theme:Theme;inter:boolean;title:string;fav:'a'|'b'|'kkeep';customTab:boolean};
const defaults:Preferences={theme:'purple',inter:true,title:'',fav:'kkeep',customTab:false};
const KEY='kkeep-glass-design-v1';
const EVENT='kkeep-glass-design-change';
function readPrefs():Preferences{
 try{
  const raw=JSON.parse(localStorage.getItem(KEY)||'null');
  if(!raw||typeof raw!=='object')return defaults;
  return {theme:colors.some(([id])=>id===raw.theme)?raw.theme:'purple',inter:raw.inter!==false,title:typeof raw.title==='string'?raw.title.slice(0,60):'',fav:raw.fav==='a'||raw.fav==='b'?raw.fav:'kkeep',customTab:raw.customTab===true};
 }catch{return defaults;}
}
export function useGlassPrefs(){
 const [prefs,setPrefs]=useState(defaults);
 useEffect(()=>{
  const refresh=()=>setPrefs(readPrefs());
  refresh();window.addEventListener(EVENT,refresh);window.addEventListener('storage',refresh);
  return()=>{window.removeEventListener(EVENT,refresh);window.removeEventListener('storage',refresh);};
 },[]);
 function update(patch:Partial<Preferences>){
  const next={...prefs,...patch};setPrefs(next);
  try{localStorage.setItem(KEY,JSON.stringify(next));window.dispatchEvent(new Event(EVENT));}catch{/* Still works for this visit. */}
 }
 return {prefs,update};
}
const iconFor=(fav:Preferences['fav'])=>fav==='kkeep'?'/kkeep-icon.png':'/glass-design/favicon-'+fav+'.png';
export function GlassPreferencesBridge(){
 const {prefs}=useGlassPrefs();const pathname=usePathname();
 useEffect(()=>{
  document.documentElement.dataset.kkGlassTheme=prefs.theme;
  if(!prefs.customTab)return;
  document.title=prefs.title.trim()||'Kkeep';
  let link=document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if(!link){link=document.createElement('link');link.rel='icon';document.head.append(link);}
  // Keep all declared browser icons consistent with the selected tab icon.
  document.querySelectorAll<HTMLLinkElement>('link[rel="icon"],link[rel="shortcut icon"]').forEach(icon=>{icon.href=iconFor(prefs.fav);icon.removeAttribute('sizes');icon.type='image/png';});
 },[prefs,pathname]);
 return null;
}
const tabs=[['home','Home',Home],['games','Games',Gamepad2],['chat','Chat',MessageCircle],['settings','Settings',Settings]] as const;
export function GlassNav({view,local=false,onSelect}:{view:GlassView;local?:boolean;onSelect?:(view:GlassView)=>void}){
 return <nav className="kk-glass-nav" aria-label="Main navigation"><div className="kk-glass-bar">
 {tabs.map(([id,label,Icon])=><a className={'kk-glass-seg kk-glow '+(id===view?'is-on':'')} key={id} href={id==='chat'?'/chat':(local?'':'/')+(id==='home'?'#home':'#'+id)} aria-label={label} aria-current={id===view?'page':undefined} onClick={event=>{if(!local||id==='chat'||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;event.preventDefault();onSelect?.(id);}}><Icon size={20} aria-hidden="true"/><span>{label}</span></a>)}
 </div></nav>;
}
export function GlassBackground({paused=false}:{paused?:boolean}){
 const {prefs}=useGlassPrefs();
 const root=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null);
 const state=useRef({raf:0,paused:false,animOn:true,intOn:true,thT:[.6,.33,1],thA:0,mAt:0,mx:.5,my:.5});
 const [reduced,setReduced]=useState(false);
 useEffect(()=>{
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>setReduced(mq.matches);sync();mq.addEventListener('change',sync);
  return()=>mq.removeEventListener('change',sync);
 },[]);
 useEffect(()=>{state.current.paused=paused;state.current.animOn=!reduced;state.current.intOn=prefs.inter&&!reduced;state.current.thT=GLASS_TINTS[prefs.theme];state.current.thA=prefs.theme==='purple'||prefs.theme==='white'?0:.85;},[prefs,paused,reduced]);
 useEffect(()=>{
  const c=canvas.current;if(!c||reduced)return;
  const cleanup=mountGlassBackground(c,state.current);
  const move=(event:PointerEvent)=>{
   if(!state.current.intOn||event.pointerType==='touch')return;
   const r=c.getBoundingClientRect();if(!r.width||!r.height)return;
   state.current.mx=(event.clientX-r.left)/r.width;state.current.my=1-(event.clientY-r.top)/r.height;state.current.mAt=performance.now();
   if(event.target instanceof Element){const t=event.target.closest<HTMLElement>('.kk-glow');if(t){const b=t.getBoundingClientRect();t.style.setProperty('--mx',(event.clientX-b.left)+'px');t.style.setProperty('--my',(event.clientY-b.top)+'px');}}
  };
  window.addEventListener('pointermove',move,{passive:true});
  return()=>{window.removeEventListener('pointermove',move);cleanup?.();};
 },[reduced]);
 return <div className={'kk-glass-sky'+(paused||reduced?' is-paused':'')} ref={root} aria-hidden="true"><div className="kk-glass-layer layer-one"/><div className="kk-glass-layer layer-two"/><canvas className="kk-glass-canvas" ref={canvas}/><div className="kk-glass-shade"/></div>;
}
export function GlassSettings(){
 const {prefs,update}=useGlassPrefs();
 return <section className="kk-glass-panel kk-glow kk-settings" aria-label="Settings">
  <h1 className="kk-glass-heading">Settings</h1>
  <div className="kk-glass-section"><h2>Appearance</h2><strong>Theme color</strong><small>Choose an accent for controls and selections.</small><div className="kk-swatches" role="group" aria-label="Theme color">{colors.map(([id,color])=><button className={'kk-swatch '+(prefs.theme===id?'is-on':'')} type="button" key={id} style={{background:color}} aria-label={id} aria-pressed={prefs.theme===id} onClick={()=>update({theme:id})}/>)}</div></div>
  <div className="kk-glass-row"><div><strong>Interactive background</strong><small>Respond to your pointer</small></div><button type="button" className={'kk-glass-toggle kk-glow '+(prefs.inter?'is-on':'')} role="switch" aria-label="Interactive background" aria-checked={prefs.inter} onClick={()=>update({inter:!prefs.inter})}><span/></button></div>
  <div className="kk-glass-section"><h2>Browser tab</h2><label><strong>Tab title</strong><small>Shown on the browser tab. Leave empty for “Kkeep”.</small><input className="kk-glass-input" value={prefs.title} placeholder="Kkeep" maxLength={60} onChange={event=>update({title:event.target.value,customTab:true})}/></label></div>
  <div className="kk-glass-section"><strong>Favicon</strong><small>Icon shown on the browser tab.</small><div className="kk-favorites" role="group" aria-label="Favicon">{(['a','b','kkeep'] as const).map(id=><button className={'kk-favorite kk-glow '+(prefs.fav===id?'is-on':'')} key={id} type="button" aria-label={id==='a'?'A icon':id==='b'?'ATS logo':'Kkeep logo'} aria-pressed={prefs.fav===id} onClick={()=>update({fav:id,customTab:true})}><img src={iconFor(id)} alt=""/></button>)}</div><div className="kk-tab-preview" aria-hidden="true"><img src={iconFor(prefs.fav)} alt=""/><span>{prefs.title.trim()||'Kkeep'}</span></div></div>
 </section>;
}
export function GlassChatShell({children}:{children:ReactNode}){return <div className="kk-glass-chat"><GlassBackground/>{children}</div>;}
