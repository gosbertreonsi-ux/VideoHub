'use client';
import {useState} from 'react';
type Featured={id:string;slug:string;name:string;synopsis:string;posterUrl:string;bannerUrl:string|null;releaseYear:number;sourceType:string;views:number};
export function CinematicHero({titles}:{titles:Featured[]}){
 const [index,setIndex]=useState(0);
 const t=titles[index];
 const move=(delta:number)=>setIndex(i=>(i+delta+titles.length)%titles.length);
 return <section className="cinema-hero" aria-label="Featured media">
 {(t || process.env.NEXT_PUBLIC_PREVIEW_ARTWORK_URL) && <img key={t?.id || "preview"} className="cinema-art" src={t ? t.bannerUrl || t.posterUrl : process.env.NEXT_PUBLIC_PREVIEW_ARTWORK_URL} alt=""/>}
 <div className="cinema-shade"/>
 <div className="cinema-title"><span className="cinema-kicker">VIDEOHUB / FEATURED</span><h1>{t?.name||'Cinema without limits.'}</h1></div>
 <div className="cinema-summary"><p>{t?.synopsis||'Discover a curated library of authorized media. New titles appear here when published.'}</p><a href="/browse" className="cinema-tag">Explore catalogue</a></div>
 {t&&<a className="cinema-play" href={'/title/'+t.slug} aria-label={'Play '+t.name}><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></a>}
 <div className="cinema-meta">{t&&<><span>Year <b>{t.releaseYear}</b></span><span>Source <b>{t.sourceType}</b></span><span>Views <b>{t.views.toLocaleString()}</b></span></>}<a href="#catalogue">Explore ↓</a></div>
 {titles.length>1&&<div className="cinema-controls"><button onClick={()=>move(-1)} aria-label="Previous title">↑</button><span>{index+1}/{titles.length}</span><button onClick={()=>move(1)} aria-label="Next title">↓</button></div>}
 </section>;
}
