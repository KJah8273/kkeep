'use client';
import {Search} from 'lucide-react';
import {useEffect,useState,type FormEvent,type MouseEvent} from 'react';
import Link from 'next/link';
import {apps,clashRoyaleUrl,type App} from '@/lib/apps';
import {linkedGames} from '@/lib/games/linked-games';
import {prepareProxy} from '@/lib/proxy-client';
import type {HomeOrbitProps} from '@/components/home-orbit';
import {GlassNav,GlassBackground,GlassSettings,type GlassView} from '@/components/kkeep-glass';

function enterGameFullscreen(event:MouseEvent<HTMLAnchorElement>){
  if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const page=document.documentElement as HTMLElement & {webkitRequestFullscreen?:()=>void};
  // Keep the fullscreen request inside the tap; client navigation retains this document.
  try{
    if(!document.fullscreenElement){
      if(page.requestFullscreen)void page.requestFullscreen().catch(()=>{});
      else page.webkitRequestFullscreen?.();
    }
  }catch{/* The game still fills the window when native fullscreen is unavailable. */}
}


type KkeepHomeProps=HomeOrbitProps&{
 onFocusChange?:(value:boolean)=>void;onBusyChange?:(value:boolean)=>void;onSearch:(value:string)=>void;onApp:(app:App)=>void;
};
type CatalogGame = {name:string;href:string;cover:string;contain:boolean;full:boolean;app?:App};
const games:CatalogGame[]=[
 ...linkedGames.map(game=>({name:game.name,href:'/play/'+game.slug,cover:game.cover,contain:game.coverFit==='contain',full:true})),
 {name:'Clash Royale',href:clashRoyaleUrl,cover:'/icons/clash-royale.webp',contain:false,full:false},
 {name:"How to Fish",href:"/games/how-to-fish/",cover:"/games/covers/how-to-fish.webp",contain:false,full:false},
 {name:"Stick War: Legacy",href:"/games/stick-war-legacy/",cover:"/games/covers/stick-war-legacy.webp",contain:false,full:false},
 {name:"Subway Surfers",href:"/games/subway-surfers/",cover:"/games/covers/subway-surfers.webp",contain:false,full:false},
 {name:"Idle Mining Empire",href:"/games/idle-mining-empire/",cover:"/games/covers/idle-mining-empire.webp",contain:false,full:false},
 {name:"Solar Smash",href:"/games/solar-smash/",cover:"/games/covers/solar-smash.webp",contain:false,full:false},
 {name:"Kick the Buddy",href:"/games/kick-the-buddy/",cover:"/games/covers/kick-the-buddy.webp",contain:false,full:false},
 {name:"Geometry Dash",href:"/games/geometry-dash/",cover:"/games/covers/geometry-dash.webp",contain:false,full:false},
 {name:"Bad Piggies",href:"/games/bad-piggies/",cover:"/games/covers/bad-piggies.webp",contain:false,full:false},
 {name:"Trees Hate You",href:"/games/trees-hate-you/",cover:"/games/covers/trees-hate-you.webp",contain:false,full:false},
 {name:"Angry Birds",href:"/games/angry-birds/",cover:"/games/covers/angry-birds.webp",contain:false,full:false},
 {name:"2 3 4 Player Games",href:"https://player1234.testerqrr1.chatgpt.site/",cover:"/games/covers/234-player-games-official.png",contain:true,full:false},
 {name:"Stickman Duel",href:"/games/stickman-duel/",cover:"/games/covers/stickman-duel.webp",contain:false,full:false},
 {name:'هجولة الطارة',href:'/hgola-altara',cover:'/games/covers/hgola-altara.webp',contain:false,full:true},
 {name:'Stick Fight',href:'/stick-fight',cover:'/games/covers/stick-fight.png',contain:false,full:true},
 ...apps.filter(app=>app.engine||app.cloud&&app.cloud!=='clash').map(app=>({name:app.name,href:app.external?app.url:app.path,cover:app.icon,contain:true,full:false,app}))
];
function currentView():GlassView{const hash=window.location.hash;return hash==='#games'?'games':hash==='#settings'?'settings':'home';}
export default function KkeepHome({onSearch,onApp,onFocusChange,onBusyChange,paused=false}:KkeepHomeProps){
 const [view,setView]=useState<GlassView>('home'),[query,setQuery]=useState('');
 useEffect(()=>{const sync=()=>setView(currentView());sync();window.addEventListener('hashchange',sync);window.addEventListener('popstate',sync);return()=>{window.removeEventListener('hashchange',sync);window.removeEventListener('popstate',sync);};},[]);
 useEffect(()=>()=>{onFocusChange?.(false);onBusyChange?.(false);},[onFocusChange,onBusyChange]);
 function select(next:GlassView){if(next==='chat')return;if(next!==view)window.history.pushState(null,'','#'+next);setView(next);}
 function submit(event:FormEvent){event.preventDefault();if(query.trim())onSearch(query.trim());}
 return <section className="kk-glass-home" aria-label="Kkeep home"><GlassBackground paused={paused}/><GlassNav view={view} local onSelect={select}/>
 <div className="kk-glass-hero" key={view}>
 {view==='home'&&<div className="kk-glass-center"><h1 className="kk-glass-title">Kkeep</h1><form className="kk-glass-search kk-glow" role="search" onSubmit={submit}><Search size={22} aria-hidden="true"/><input type="text" aria-label="Search or enter URL" placeholder="Search or enter URL…" value={query} onFocus={()=>{prepareProxy();onFocusChange?.(true);}} onBlur={()=>onFocusChange?.(false)} onChange={event=>setQuery(event.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false}/><button type="submit" disabled={!query.trim()}>Go</button></form></div>}
 {view==='games'&&<section className="kk-glass-panel kk-glass-games kk-glow" aria-label="Games"><h1 className="kk-glass-heading">Games</h1><div className="kk-glass-grid">{games.map(game=>{const body=<><img src={game.cover} className={game.contain?'contain':''} alt="" width={160} height={100} loading="lazy"/><span dir="auto">{game.name}</span></>;return game.full?<Link className="kk-game-card kk-glow" key={game.href} href={game.href} prefetch={false} onClick={enterGameFullscreen} aria-label={'Play '+game.name}>{body}</Link>:<a className="kk-game-card kk-glow" key={game.href} href={game.href} aria-label={'Play '+game.name} onClick={event=>{const app=game.app;if(!app||app.external||app.engine||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();onApp(app);}}>{body}</a>;})}</div></section>}
 {view==='settings'&&<GlassSettings/>}
 </div></section>;
}
