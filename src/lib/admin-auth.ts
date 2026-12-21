import {headers,cookies} from 'next/headers';
import {timingSafeEqual,createHmac} from 'node:crypto';
function equal(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)}
export function validPassword(value:string){const p=process.env.ADMIN_PASSWORD;return !!p&&p.length>=16&&equal(value,p)}
function sign(exp:string){return createHmac('sha256',process.env.ADMIN_PASSWORD||'').update('videohub-session:'+exp).digest('hex')}
export function sessionToken(){const exp=String(Date.now()+8*3600000);return exp+'.'+sign(exp)}
export function isAdmin(){const p=process.env.ADMIN_PASSWORD;if(!p||p.length<16)return false;const token=cookies().get('vh_admin')?.value||'';const [exp,sig]=token.split('.');return (!!sig&&Number(exp)>Date.now()&&equal(sig,sign(exp)))||equal(headers().get('authorization')||'','Basic '+Buffer.from('admin:'+p).toString('base64'))}
