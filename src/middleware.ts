import { NextRequest, NextResponse } from 'next/server';
export function middleware(request: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 16) return new NextResponse('Admin access is not configured',{status:503});
  const expected = 'Basic '+btoa('admin:'+password);
  if (request.headers.get('authorization') !== expected) return new NextResponse('Authentication required',{status:401,headers:{'WWW-Authenticate':'Basic realm="VideoHub", charset="UTF-8"','Cache-Control':'no-store'}});
  return NextResponse.next();
}
export const config = { matcher: ['/admin/:path*'] };
