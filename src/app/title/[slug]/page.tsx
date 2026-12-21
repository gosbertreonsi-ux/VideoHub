import { db } from '../../../lib/db';
import { notFound } from 'next/navigation';
import { CinemaPlayer } from '../../../components/CinemaPlayer';
export const dynamic='force-dynamic';
export default async function TitleDetailPage({params}:{params:{slug:string}}){
 const asset=await db.title.findUnique({where:{slug:params.slug},include:{genres:true}});
 if(!asset)notFound();
 const https=(value:string|null)=>{try{return !!value&&new URL(value).protocol==='https:'}catch{return false}};
 const file=asset.sourceType==='OWN'&&asset.license!=='EMBED_ONLY'&&https(asset.fileUrl)?asset.fileUrl:null;
 const embed=asset.sourceType==='YOUTUBE'&&/^[A-Za-z0-9_-]{11}$/.test(asset.embedId||'')?'https://www.youtube-nocookie.com/embed/'+asset.embedId:asset.sourceType==='VIMEO'&&/^\d+$/.test(asset.embedId||'')?'https://player.vimeo.com/video/'+asset.embedId:null;
 await db.title.update({where:{id:asset.id},data:{views:{increment:1}}});
 return <main className="detail-cinema"><div className="detail-backdrop" aria-hidden="true"><img src={asset.bannerUrl||asset.posterUrl} alt=""/></div><div className="detail-inner"><a href="/browse" className="detail-back">← Catalogue</a><div className="detail-heading"><div><span className="cinema-kicker">VIDEOHUB / NOW SHOWING</span><h1>{asset.name}</h1><div className="detail-tags">{[String(asset.releaseYear),asset.sourceType,...asset.genres.map(g=>g.name)].map((s,i)=><span key={i}>{s}</span>)}</div></div><p>{asset.synopsis}</p></div><CinemaPlayer name={asset.name} artwork={asset.bannerUrl||asset.posterUrl} file={file} embed={embed}/><div className="detail-footer"><span>{(asset.views+1).toLocaleString()} page views · {asset.license}</span>{file&&asset.license==='SELF_OWNED'&&<a id="download" href={file} download className="cinema-tag">Download media</a>}</div></div></main>;
}
