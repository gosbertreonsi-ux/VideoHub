import { db } from '../lib/db';
import { CinematicHero } from '../components/home/CinematicHero';
import { VideoCard } from '../components/VideoCard';
export const dynamic='force-dynamic';
export default async function HomePage(){
 const [featured,latest]=await Promise.all([db.title.findMany({orderBy:[{views:'desc'},{createdAt:'desc'}],take:6,select:{id:true,slug:true,name:true,synopsis:true,posterUrl:true,bannerUrl:true,releaseYear:true,sourceType:true,views:true}}),db.title.findMany({orderBy:{createdAt:'desc'},take:12})]);
 return <><CinematicHero titles={featured}/><section id="catalogue" className="cinema-library"><div className="flex justify-between items-center mb-6"><h2 className="text-2xl font-semibold text-white">Latest releases</h2><a href="/browse">Explore all →</a></div><div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">{latest.map(t=><VideoCard key={t.id} {...t}/>)}</div>{!latest.length&&<p>No titles published yet.</p>}</section></>;
}
