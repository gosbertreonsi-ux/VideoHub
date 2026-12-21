import { db } from '../../lib/db';
import { VideoCard } from '../../components/VideoCard';
export const dynamic='force-dynamic';
export default async function TrendingPage(){
 const titles=await db.title.findMany({where:{createdAt:{gte:new Date(Date.now()-30*86400000)}},orderBy:{views:'desc'},take:30});
 return <main className="space-y-6"><h1 className="text-3xl font-bold">Recent popular titles</h1><p>Titles added in the last 30 days, ranked by recorded detail-page views.</p><div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">{titles.map(t=><VideoCard key={t.id} {...t}/>)}</div>{!titles.length&&<p>No recent titles.</p>}</main>;
}
