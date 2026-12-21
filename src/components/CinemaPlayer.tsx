'use client';
import {useState,useRef} from 'react';
export function CinemaPlayer({name,artwork,file,embed}:{name:string;artwork:string;file:string|null;embed:string|null}){
 const [playing,setPlaying]=useState(false),[failed,setFailed]=useState(false);
 const frame=useRef<HTMLDivElement>(null);
 return <div className="detail-player-wrap"><div ref={frame} className="detail-player">
 {!file&&!embed?<p className="p-8">Playback unavailable for this title.</p>:!playing?<><img src={artwork} alt="" className="detail-player-art"/><button className="cinema-play" onClick={()=>setPlaying(true)} aria-label={'Play '+name}>▶</button></>:file?<video controls autoPlay playsInline src={file} className="w-full h-full" onError={()=>setFailed(true)}/>:<iframe src={embed+(embed?.includes('?')?'&':'?')+'autoplay=1'} title={name} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="w-full h-full border-0"/>}
 {failed&&<div role="alert" className="absolute bottom-12 left-4 bg-black p-3">Unable to load media. <button onClick={()=>{setFailed(false);setPlaying(false)}}>Retry</button></div>}
 </div>{playing&&<div className="flex justify-end gap-4 py-2"><button onClick={()=>{setPlaying(false);setFailed(false)}}>Close player</button><button onClick={()=>{frame.current?.requestFullscreen?.().catch(()=>{})}}>Fullscreen</button></div>}</div>;
}
