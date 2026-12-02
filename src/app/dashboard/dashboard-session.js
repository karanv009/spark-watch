import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { currentUser, SESSION_COOKIE } from '@/services/auth';

export function roleHome(role) {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'resident') return '/dashboard/resident';
  return '/dashboard';
}

export async function dashboardSession(requiredRole) {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) redirect('/login');
  let user;
  try {
    user = await currentUser(token);
  } catch {
    return null;
  }
  if (!user || !['admin', 'resident', 'manager'].includes(user.role)) redirect('/login');
  if (requiredRole && user.role !== requiredRole) redirect(roleHome(user.role));
  return { user, token };
}
