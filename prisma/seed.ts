import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main(){
 for(const genre of [{name:'Action',slug:'action'},{name:'Sci-Fi',slug:'sci-fi'},{name:'Documentary',slug:'documentary'}]){
 await prisma.genre.upsert({where:{slug:genre.slug},update:{},create:genre});
 }
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>prisma.$disconnect());
