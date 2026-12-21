'use client';
import {useState,useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {SearchModal} from '../SearchModal';
const links=[['/','Home'],['/browse','Browse'],['/games','Library'],['/collections','Collections'],['/top','Top'],['/trending','Trending'],['/admin','Admin']];
export function NavigationHeader(){
 const [open,setOpen]=useState(false);const path=usePathname();
 useEffect(()=>{const handler=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setOpen(true)}};window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)},[]);
 return <><nav className="cinema-dock" aria-label="Main navigation"><a href="/" className="cinema-brand">VH</a>{links.map(([href,label])=><a key={href} href={href} aria-current={path===href?'page':undefined}>{label}</a>)}<button onClick={()=>setOpen(true)} aria-label="Search catalogue">⌕</button></nav><SearchModal isOpen={open} onClose={()=>setOpen(false)}/></>;
}
