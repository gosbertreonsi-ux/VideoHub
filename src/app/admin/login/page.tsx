import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {validPassword,sessionToken} from '../../../lib/admin-auth';
export const dynamic='force-dynamic';
export default function Login({searchParams}:{searchParams:{error?:string}}){async function login(data:FormData){'use server';if(data.get('username')!=='admin'||!validPassword(String(data.get('password')||'')))redirect('/admin/login?error=1');cookies().set('vh_admin',sessionToken(),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:28800});redirect('/admin')}
return <main className="max-w-md mx-auto py-16"><h1 className="text-3xl font-bold mb-6">Content studio</h1><form action={login} className="admin-edit"><label>Username<input name="username" autoComplete="username" required/></label><label>Password<input name="password" type="password" autoComplete="current-password" required/></label>{searchParams.error&&<p role="alert">Invalid credentials.</p>}<button className="cinema-tag">Sign in</button></form></main>}
