import { db } from '../../../lib/db';
import { notFound } from 'next/navigation';
export const dynamic = 'force-dynamic';
export default async function TitleDetailPage({params}:{params:{slug:string}}) {
  const asset = await db.title.findUnique({where:{slug:params.slug}});
  if (!asset) notFound();
  const https = (value:string|null) => {try{return !!value && new URL(value).protocol==='https:'}catch{return false}};
  const file = asset.sourceType==='OWN' && asset.license!=='EMBED_ONLY' && https(asset.fileUrl) ? asset.fileUrl : null;
  const embed = asset.sourceType==='YOUTUBE' && /^[A-Za-z0-9_-]{11}$/.test(asset.embedId||'') ? 'https://www.youtube-nocookie.com/embed/'+asset.embedId : asset.sourceType==='VIMEO' && /^\d+$/.test(asset.embedId||'') ? 'https://player.vimeo.com/video/'+asset.embedId : null;
  await db.title.update({where:{id:asset.id},data:{views:{increment:1}}});
  return <main className="max-w-5xl mx-auto space-y-6">
    <a href="/browse" className="text-cyan-400">Back to catalogue</a>
    <section className="aspect-video bg-black rounded-xl overflow-hidden">
      {file ? <video controls playsInline preload="metadata" src={file} poster={asset.posterUrl} className="w-full h-full"/> : embed ? <iframe src={embed} title={asset.name} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="w-full h-full border-0"/> : <p className="p-8 text-gray-300">Playback unavailable for this title.</p>}
    </section>
    <section className="space-y-3"><h1 className="text-3xl font-bold">{asset.name}</h1><p>{asset.releaseYear} · {asset.sourceType} · {asset.license}</p><p>{asset.synopsis}</p>
    {file && asset.license==='SELF_OWNED' && <a id="download" href={file} download className="inline-block bg-cyan-700 rounded-lg px-5 py-3">Download media</a>}</section>
  </main>;
}
