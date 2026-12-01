'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Lock, LogOut, Mail, ShieldCheck, Zap } from 'lucide-react';
import { ApiError, getMe, getStoredToken, login, logout } from '../../services/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setCheckingSession(false);
      return;
    }

    getMe()
      .then((profile) => setUser(profile))
      .catch(() => setUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email, password);
      const profile = await getMe();
      setUser(profile);
      setPassword('');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to reach backend server. Make sure it is running on port 8000.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleLogout() {
    logout();
    setUser(null);
    setError('');
  }

  return (
    <main className="min-h-screen bg-[#0c1814] text-white flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-emerald-500/15 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-amber-400/10 blur-[110px]"
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-spark-forest/70 backdrop-blur-xl border border-white/10 p-8 shadow-2xl shadow-black/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-spark-dark border border-spark-mint/30 flex items-center justify-center">
              <Zap className="w-5 h-5 text-spark-amber" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-wide">SPARK-WATCH</h1>
              <p className="text-xs text-spark-muted">Campus Utility Auth</p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-white/70 hover:text-spark-mint transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </Link>
        </div>

        {checkingSession ? (
          <div className="py-10 text-center text-sm text-spark-muted">
            Checking session...
          </div>
        ) : user ? (
          <div className="space-y-5">
            <div className="rounded-2xl bg-spark-dark/70 border border-spark-mint/20 p-5 space-y-3">
              <div className="flex items-center gap-2 text-spark-mint text-sm font-semibold">
                <ShieldCheck className="w-4 h-4" />
                Signed in
              </div>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="text-spark-muted">Name:</span> {user.name}
                </p>
                <p>
                  <span className="text-spark-muted">Email:</span> {user.email}
                </p>
                <p>
                  <span className="text-spark-muted">Role:</span>{' '}
                  <span className="inline-block px-2 py-0.5 rounded-full bg-spark-mint/15 text-spark-mint text-xs font-semibold uppercase">
                    {user.role}
                  </span>
                </p>
                <p className="text-xs text-spark-muted pt-1">
                  Assigned Buildings: {user.building_ids?.length ? user.building_ids.join(', ') : 'None'}
                </p>
                <p className="text-xs text-spark-muted">
                  Assigned Units: {user.unit_ids?.length ? user.unit_ids.join(', ') : 'None'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-spark-muted mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-spark-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@sparkwatch.demo"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-spark-mint/50"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-medium text-spark-muted mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-spark-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-spark-mint/50"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-500/15 border border-red-400/30 px-3.5 py-2.5 text-xs text-red-200"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-spark-dark hover:bg-emerald-900 disabled:opacity-60 border border-spark-mint/30 text-sm font-semibold text-white transition-colors shadow-lg shadow-spark-dark/40"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
