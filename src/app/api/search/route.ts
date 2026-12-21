import {NextResponse} from 'next/server';
import {db} from '../../../lib/db';
export const dynamic='force-dynamic';
export async function GET(request:Request){const q=(new URL(request.url).searchParams.get('q')||'').trim();if(q.length>200)return NextResponse.json({error:'Search query too long'},{status:400});if(!q)return NextResponse.json([]);try{return NextResponse.json(await db.title.findMany({where:{OR:[{name:{contains:q,mode:'insensitive'}},{synopsis:{contains:q,mode:'insensitive'}},{embedId:q}]},select:{id:true,slug:true,name:true,posterUrl:true,sourceType:true,releaseYear:true},orderBy:{name:'asc'},take:8}))}catch{return NextResponse.json({error:'Search unavailable'},{status:503})}}
