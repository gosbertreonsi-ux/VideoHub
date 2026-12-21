import { headers } from 'next/headers';
import { timingSafeEqual } from 'node:crypto';
export function isAdmin() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 16) return false;
  const expected = Buffer.from('Basic '+Buffer.from('admin:'+password).toString('base64'));
  const actual = Buffer.from(headers().get('authorization') || '');
  return actual.length === expected.length && timingSafeEqual(actual,expected);
}
