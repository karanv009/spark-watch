import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { currentUser, SESSION_COOKIE } from '@/services/auth';
import SignOutButton from './SignOutButton';

export const metadata = { title: 'Dashboard | Spark-Watch' };

const roles = {
  admin: 'Administrator',
  manager: 'Facility manager',
  resident: 'Resident',
};

export default async function Dashboard() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) redirect('/login');

  let user;
  try {
    user = await currentUser(token);
  } catch {
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-white">
        <h1 className="text-2xl font-semibold">Account unavailable</h1>
        <p className="my-4 text-white/75">Your account could not be loaded. Refresh this page to try again.</p>
        <SignOutButton />
      </main>
    );
  }

  if (!user || !Object.hasOwn(roles, user.role)) redirect('/login');

  return (
    <main className="mx-auto max-w-3xl px-6 py-24 text-white">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-300">{roles[user.role]}</p>
          <h1 className="mt-2 text-3xl font-semibold">Welcome, {user.name}</h1>
          <p className="mt-2 text-white/75">{user.email}</p>
        </div>
        <SignOutButton />
      </header>
      <dl className="mt-8 rounded-xl border border-white/15 bg-white/5 p-5">
        <dt className="font-semibold">Campus access</dt>
        <dd className="mt-2 text-white/75">
          {user.role === 'admin' && 'All buildings in your community'}
          {user.role === 'manager' && `Assigned buildings: ${user.building_ids.length}`}
          {user.role === 'resident' && `Assigned units: ${user.unit_ids.length}`}
        </dd>
      </dl>
    </main>
  );
}
