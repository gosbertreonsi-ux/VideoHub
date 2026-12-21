import { db } from '../../lib/db';
export const dynamic = 'force-dynamic';
export default async function CollectionsPage({searchParams}:{searchParams:{q?:string}}) {
 const q=(searchParams.q||'').slice(0,200);
 const collections=await db.collection.findMany({where:{name:{contains:q,mode:'insensitive'}},include:{_count:{select:{titles:true}}},orderBy:{name:'asc'}});
 return <main className="space-y-6"><h1 className="text-3xl font-bold">Collections</h1><form className="flex gap-2"><input name="q" aria-label="Search collections" defaultValue={q} className="bg-gray-900 p-3 rounded" maxLength={200}/><button>Search</button></form><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{collections.map(c=><a key={c.id} href={'/collections/'+c.slug} className="bg-gray-900 rounded-xl p-6"><h2 className="font-bold text-xl">{c.name}</h2><p>{c._count.titles} titles</p></a>)}</div>{!collections.length&&<p>No collections found.</p>}</main>;
}
