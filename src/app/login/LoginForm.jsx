'use client';

import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, User } from 'lucide-react';
import { signIn } from '@/services/session';
import styles from './login.module.css';

export default function LoginForm() {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function handleSignIn(event) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    setError('');
    setPending(true);

    try {
      await signIn(fields.get('email'), fields.get('password'));
      window.location.replace('/dashboard');
    } catch (error) {
      setError(error instanceof TypeError ? 'Could not reach sign-in. Try again.' : error.message);
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="sign-in-title">
      <p className={styles.kicker}>Welcome back</p>
      <h1 id="sign-in-title" className={styles.title}>SIGN <em>IN</em></h1>
      <p className={styles.description}>Sign in with your Spark Watch account.</p>

      <form method="post" action="/api/session" onSubmit={handleSignIn} aria-busy={pending}>
        <label className={styles.field}>
          <User aria-hidden="true" size={21} />
          <span className="sr-only">Email</span>
          <input name="email" type="email" placeholder="Email" autoComplete="username" required />
        </label>

        <div className={styles.field}>
          <Lock aria-hidden="true" size={20} />
          <label className="sr-only" htmlFor="login-password">Password</label>
          <input
            id="login-password"
            name="password"
            type={passwordVisible ? 'text' : 'password'}
            placeholder="Password"
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            aria-label={passwordVisible ? 'Hide password' : 'Show password'}
            onClick={() => setPasswordVisible(visible => !visible)}
          >
            {passwordVisible ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}
          </button>
        </div>

        <button className={styles.submit} type="submit" disabled={pending}>
          {pending ? 'Signing in…' : 'Sign in'} <ArrowRight aria-hidden="true" size={19} />
        </button>
      </form>
      <p className={styles.notice} role="alert">
        {error}
      </p>
    </section>
  );
}
