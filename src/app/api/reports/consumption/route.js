import { cookies } from 'next/headers';
import { currentUser, SESSION_COOKIE } from '@/services/auth';
import { campusRequest } from '@/services/campus';

const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
const allowedParams = ['building_id', 'meter_id', 'utility_type', 'from', 'to', 'group_by'];

export async function GET(request) {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return new Response('Sign in to download reports.', { status: 401, headers });
  let user;
  try {
    user = await currentUser(token);
  } catch {
    return new Response('Report download is temporarily unavailable.', { status: 503, headers });
  }
  if (!user) return new Response('Sign in to download reports.', { status: 401, headers });
  if (!['admin', 'manager'].includes(user.role)) {
    return new Response('This account cannot download reports.', { status: 403, headers });
  }

  const query = new URLSearchParams();
  for (const key of allowedParams) {
    const value = request.nextUrl.searchParams.get(key);
    if (value !== null) query.set(key, value);
  }

  let report;
  try {
    report = await campusRequest(token, '/analytics/consumption?' + query);
  } catch (error) {
    return new Response(error.message, { status: error.status ?? 503, headers });
  }

  const header = 'scope_type,scope_id,utility_type,unit,group_by,period_start_utc,period_end_utc,consumption';
  // Export validated scope IDs and values instead of user-entered names.
  const rows = report.data.map(point => [
    report.scope.type, report.scope.id, report.utility_type, report.unit, report.group_by,
    point.period_start, point.period_end, point.consumption,
  ].join(','));
  return new Response([header, ...rows].join('\r\n') + '\r\n', { headers: {
    ...headers,
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': 'attachment; filename="spark-watch-consumption.csv"',
  } });
}

