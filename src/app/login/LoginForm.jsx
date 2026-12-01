'use client';

import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, User } from 'lucide-react';
import styles from './login.module.css';

export default function LoginForm() {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function previewSignIn(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <section aria-labelledby="sign-in-title">
      <p className={styles.kicker}>Welcome back</p>
      <h1 id="sign-in-title" className={styles.title}>SIGN <em>IN</em></h1>
      <p className={styles.description}>Preview campus sign-in with a sample email and password.</p>

      <form onSubmit={previewSignIn} autoComplete="off">
        <label className={styles.field}>
          <User aria-hidden="true" size={21} />
          <span className="sr-only">Email</span>
          <input type="email" placeholder="Email" required />
        </label>

        <div className={styles.field}>
          <Lock aria-hidden="true" size={20} />
          <label className="sr-only" htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type={passwordVisible ? 'text' : 'password'}
            placeholder="Password"
            autoComplete="new-password"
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

        <button className={styles.submit} type="submit">
          Sign in <ArrowRight aria-hidden="true" size={19} />
        </button>
      </form>
      <p className={styles.notice} role="status">
        {submitted && 'Preview only. Your entries were not sent or saved.'}
      </p>
    </section>
  );
}
