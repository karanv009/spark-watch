'use client';

import { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { ArrowRight, Eye, EyeOff, LockKeyhole, UserRound } from 'lucide-react';
import { IconBrandGithub, IconBrandGoogle, IconBrandLinkedin } from '@tabler/icons-react';
import styles from './login.module.css';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const providers = [
  { id: 'google', label: 'Google', Icon: IconBrandGoogle },
  { id: 'github', label: 'GitHub', Icon: IconBrandGithub },
  { id: 'linkedin_oidc', label: 'LinkedIn', Icon: IconBrandLinkedin },
].filter(({ id }) => (process.env.NEXT_PUBLIC_SPARK_AUTH_PROVIDERS || '').split(',').map(value => value.trim()).includes(id));

let client;
function getAuthClient() {
  if (!url || !key) return null;
  client ??= createClient(url, key, {
    auth: {
      storage: {
        getItem: (name) => sessionStorage.getItem(name) ?? localStorage.getItem(name),
        setItem(name, value) {
          const temporary = sessionStorage.getItem('spark-auth-temporary') === 'true';
          const storage = temporary ? sessionStorage : localStorage;
          const other = temporary ? localStorage : sessionStorage;
          storage.setItem(name, value);
          other.removeItem(name);
        },
        removeItem(name) {
          sessionStorage.removeItem(name);
          localStorage.removeItem(name);
        },
      },
    },
  });
  return client;
}

export default function LoginForm() {
  const auth = useRef(null);
  const [session, setSession] = useState(null);
  const [mode, setMode] = useState('signin');
  const [remember, setRemember] = useState(true);
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      auth.current = getAuthClient();
      if (auth.current) {
        const callback = new URLSearchParams(window.location.hash.slice(1));
        if (callback.has('error')) setNotice('The sign-in link could not be used. Please try again.');
        if (callback.get('type') === 'recovery') setMode('update');
        const { data: { subscription } } = auth.current.auth.onAuthStateChange((event, nextSession) => {
          setSession(nextSession);
          if (event === 'PASSWORD_RECOVERY') setMode('update');
          if (event === 'INITIAL_SESSION') setPending(false);
        });
        return () => subscription.unsubscribe();
      }
    } catch {
      setNotice('Campus sign-in could not be started.');
    }
    setPending(false);
  }, []);

  async function perform(operation, fallback) {
    if (!auth.current || pending) return;
    setNotice('');
    setPending(true);
    try {
      await operation(auth.current.auth);
    } catch {
      setNotice(fallback);
    } finally {
      setPending(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get('email') || '').trim();
    const password = String(fields.get('password') || '');
    const redirectTo = window.location.origin + '/login';
    const failure = {
      signin: 'Could not sign in. Check your email and password and try again.',
      recover: 'Could not request a reset link. Please try again.',
      update: 'Could not update your password. Request a new link if this one has expired.',
    };

    await perform(async (service) => {
      if (mode === 'recover') {
        const { error } = await service.resetPasswordForEmail(email, { redirectTo });
        if (error) throw error;
        setNotice('If the account exists, you’ll receive a password reset link.');
        return;
      }
      if (mode === 'update') {
        const { error } = await service.updateUser({ password });
        if (error) throw error;
        setMode('signin');
        return;
      }
      sessionStorage.setItem('spark-auth-temporary', String(!remember));
      const { error } = await service.signInWithPassword({ email, password });
      if (error) throw error;
    }, failure[mode]);
  }

  function signInWith(provider) {
    return perform(async (service) => {
      sessionStorage.setItem('spark-auth-temporary', String(!remember));
      const { error } = await service.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin + '/login' },
      });
      if (error) throw error;
    }, 'Could not start social sign-in. Please try again.');
  }

  function changeMode(next) {
    setNotice('');
    setVisible(false);
    setMode(next);
  }

  const signedIn = session && mode !== 'update';
  const configured = Boolean(url && key);
  const heading = { signin: <>SIGN <em>IN</em></>, recover: <>RESET <em>PASSWORD</em></>, update: <>NEW <em>PASSWORD</em></> };
  const actions = { signin: 'Sign in', recover: 'Send reset link', update: 'Update password' };

  return (
    <section aria-labelledby="sign-in-title">
      <p className={styles.kicker}>{signedIn ? 'Campus account' : 'Welcome back'}</p>
      <h1 id="sign-in-title" className={styles.title}>{signedIn ? 'Signed in' : heading[mode]}</h1>
      {signedIn ? (
        <>
          <p className={styles.description}>Signed in as {session.user.email}</p>
          <a className={styles.submit} href="/#live-monitoring">Open campus analytics <ArrowRight size={19} /></a>
          <button type="button" disabled={pending} className={styles.textButton}
            onClick={() => perform(async (service) => {
              const { error } = await service.signOut({ scope: 'local' });
              if (error) throw error;
            }, 'Could not sign out. Please try again.')}>Sign out</button>
        </>
      ) : (
        <>
          <p className={styles.description}>Access your campus insights and monitor resources.</p>
          <form onSubmit={submit} key={mode}>
            {mode !== 'update' && (
              <label className={styles.field}>
                <UserRound aria-hidden="true" size={21} />
                <span className="sr-only">Email</span>
                <input name="email" type="email" placeholder="Email" autoComplete="email" required />
              </label>
            )}
            {mode !== 'recover' && (
              <div className={styles.field}>
                <LockKeyhole aria-hidden="true" size={20} />
                <label className="sr-only" htmlFor="login-password">{mode === 'update' ? 'New password' : 'Password'}</label>
                <input id="login-password" name="password" type={visible ? 'text' : 'password'} placeholder={mode === 'update' ? 'New password' : 'Password'} autoComplete={mode === 'update' ? 'new-password' : 'current-password'} minLength={mode === 'update' ? 8 : undefined} required />
                <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
                  {visible ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}
                </button>
              </div>
            )}
            {mode === 'signin' && (
              <div className={styles.options}>
                <label><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} /> Remember me</label>
                <button type="button" className={styles.textButton} onClick={() => changeMode('recover')}>Forgot password?</button>
              </div>
            )}
            <button className={styles.submit} type="submit" disabled={pending || !configured || (mode === 'update' && !session)}>
              {pending ? 'Please wait…' : actions[mode]} <ArrowRight aria-hidden="true" size={19} />
            </button>
          </form>
          {mode !== 'signin' && <button type="button" className={styles.textButton} onClick={() => changeMode('signin')}>Back to sign in</button>}
          {mode === 'signin' && providers.length > 0 && (
            <>
              <p className={styles.divider}>Or continue with</p>
              <div className={styles.providers}>
                {providers.map(({ id, label, Icon }) => (
                  <button key={id} type="button" disabled={pending || !configured} aria-label={'Continue with ' + label} onClick={() => signInWith(id)}>
                    <Icon aria-hidden="true" size={23} />
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
      <p className={styles.notice} role="status">{notice || (!configured && 'Campus sign-in is not configured yet.')}</p>
    </section>
  );
}
