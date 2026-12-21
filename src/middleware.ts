import {NextRequest,NextResponse} from 'next/server';
export function middleware(request:NextRequest){if(request.nextUrl.pathname==='/admin/login'||request.cookies.has('vh_admin')||request.headers.has('authorization'))return NextResponse.next();return NextResponse.redirect(new URL('/admin/login',request.url))}
export const config={matcher:['/admin/:path*']};
