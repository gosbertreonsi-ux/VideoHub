import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const titles = await db.title.findMany({orderBy:{createdAt:'desc'},take:100,select:{name:true,slug:true,sourceType:true,license:true,releaseYear:true,posterUrl:true}});
    return NextResponse.json(titles);
  } catch {
    return NextResponse.json({error:'Catalogue unavailable'},{status:503});
  }
}
