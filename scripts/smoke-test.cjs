const assert=require('node:assert/strict');
const {PrismaClient}=require('@prisma/client');
const db=new PrismaClient();
const base='http://127.0.0.1:3010';
async function main(){
 if(!process.env.DATABASE_URL?.endsWith('/videohub_ci'))throw Error('CI database required');
 await db.title.upsert({where:{slug:'ci-smoke-title'},update:{},create:{slug:'ci-smoke-title',name:'CI Smoke Title',synopsis:'Integration test fixture',posterUrl:'https://example.com/poster.jpg',sourceType:'YOUTUBE',license:'EMBED_ONLY',embedId:'abcdefghijk',releaseYear:2026}});
 for(let i=0;i<60;i++){try{if((await fetch(base+'/api/titles')).ok)break}catch{}await new Promise(r=>setTimeout(r,1000))}
 for(const path of ['/','/browse','/browse?q=CI&q=other','/collections','/top','/trending','/title/ci-smoke-title','/api/titles']){const r=await fetch(base+path);assert.equal(r.status,200,path);console.log('PASS',path)}
 const r=await fetch(base+'/api/search?q=CI%20Smoke');assert.equal(r.status,200);const rows=await r.json();assert(rows.some(t=>t.slug==='ci-smoke-title'));assert(rows.every(t=>!('fileUrl' in t)));
 assert.equal((await fetch(base+'/api/search?q='+'x'.repeat(201))).status,400);
 assert.equal((await fetch(base+'/title/nonexistent-ci-title')).status,404);
 assert.equal((await fetch(base+'/admin',{redirect:'manual'})).status,307);
 const auth='Basic '+Buffer.from('admin:'+process.env.ADMIN_PASSWORD).toString('base64');
 assert.equal((await fetch(base+'/admin',{headers:{Authorization:auth},redirect:'manual'})).status,200);
 console.log('PASS search, validation, missing title and admin access');
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>db.$disconnect());
