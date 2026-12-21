import Link from 'next/link';
interface VideoCardProps {name:string;slug:string;posterUrl:string;sourceType:'OWN'|'YOUTUBE'|'VIMEO';license:'SELF_OWNED'|'CC_BY'|'EMBED_ONLY';releaseYear:number}
export function VideoCard({name,slug,posterUrl,sourceType,releaseYear}:VideoCardProps){
 return <Link href={'/title/'+slug} className="film-card group" aria-label={'Watch '+name}><div className="film-poster"><img src={posterUrl} alt="" loading="lazy"/><span className="film-source">{sourceType}</span><span className="film-play" aria-hidden="true">▶</span><div className="film-caption"><span>{releaseYear}</span><h3>{name}</h3></div></div></Link>;
}
