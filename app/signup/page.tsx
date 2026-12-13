'use client';

import { Fragment, useEffect, useState, type SyntheticEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRightIcon,
  CalendarDaysIcon,
  CheckIcon,
  CheckCircle2Icon,
  EyeIcon,
  EyeOffIcon,
  Layers3Icon,
  ListChecksIcon,
  RouteIcon,
  SparklesIcon,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { safeRedirectPath } from '@/lib/auth-redirect';
import './auth-variations.css';
import './auth-tidy.css';

type AuthMode = 'signup' | 'login';
type AuthVariation = 'ghost' | 'cipher' | 'signal';

const authVariations: Array<{
  id: AuthVariation;
  number: string;
  name: string;
}> = [
  { id: 'ghost', number: '01', name: 'Flow Glass' },
  { id: 'cipher', number: '02', name: 'Starpath' },
  { id: 'signal', number: '03', name: 'Wayfinder' },
];

export default function SignupPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [mode, setMode] = useState<AuthMode>('login');
  const [variation, setVariation] = useState<AuthVariation>('ghost');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('error');
    if (oauthError) {
      queueMicrotask(() => {
        setError(
          oauthError === 'oauth_callback_failed'
            ? 'We could not finish signing you in. Please try again.'
            : 'The sign-in provider could not complete your request. Please try again.',
        );
      });
    }

    if (!configured) return;
    void (async () => {
      const { data } = await createClient().auth.getUser();
      if (data.user) {
        router.replace(safeRedirectPath(params.get('next')));
      }
    })();
  }, [configured, router]);

  const callbackUrl = () => {
    const params = new URLSearchParams(window.location.search);
    const callback = new URL('/auth/callback', window.location.origin);
    callback.searchParams.set('next', safeRedirectPath(params.get('next')));
    return callback.toString();
  };

  const submit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!configured) return;
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const authResponse = await fetch('/api/auth/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, mode }),
      });
      const responseBody = await authResponse.text();
      let result: { error?: string } = {};

      try {
        result = JSON.parse(responseBody) as { error?: string };
      } catch {
        if (!authResponse.ok) {
          setError(
            'The sign-in service returned an unexpected response. Please try again.',
          );
          return;
        }
      }

      if (!authResponse.ok) {
        setError(
          result.error ?? 'Could not complete your request. Please try again.',
        );
      } else if (mode === 'signup') {
        setMessage(
          'Check your email to confirm your account, then you can start using TÆLOS.',
        );
      } else {
        const params = new URLSearchParams(window.location.search);
        router.replace(safeRedirectPath(params.get('next')));
      }
    } catch {
      setError('Could not reach the sign-in service. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const continueWith = async (provider: 'google' | 'github') => {
    if (!configured) return;
    setBusy(true);
    setError('');
    try {
      const { error: oauthError } = await createClient().auth.signInWithOAuth({
        provider,
        options: { redirectTo: callbackUrl() },
      });
      if (oauthError) {
        setError(oauthError.message);
        setBusy(false);
      }
    } catch {
      setError('Could not reach the sign-in service. Please try again.');
      setBusy(false);
    }
  };

  return (
    <main className={`auth-page auth-${variation}`}>
      <nav className="auth-concept-switcher" aria-label="Choose a login design">
        <span className="auth-concept-label">Choose a concept</span>
        <div>
          {authVariations.map((item) => (
            <Fragment key={item.id}>
              <input
                className="auth-concept-radio"
                type="radio"
                name="auth-concept"
                id={`auth-concept-${item.id}`}
                value={item.id}
                checked={variation === item.id}
                onChange={() => setVariation(item.id)}
              />
              <label htmlFor={`auth-concept-${item.id}`}>
                <small>{item.number}</small>
                <span>{item.name}</span>
              </label>
            </Fragment>
          ))}
        </div>
      </nav>

      <section className="auth-story" aria-labelledby="auth-story-title">
        <Link className="auth-brand" href="/signup" aria-label="TÆLOS home">
          <span className="auth-brand-mark" aria-hidden="true">
            <img src="/taelos-mark.svg" alt="" />
          </span>
          <img
            className="auth-brand-wordmark"
            src="/taelos-wordmark.svg"
            alt="TÆLOS"
          />
        </Link>

        <div className="auth-visual" aria-hidden="true">
          <div className="auth-concept-art auth-flow-art">
            <div className="auth-flow-line" />
            <div className="auth-flow-card auth-flow-card-one">
              <CheckCircle2Icon />
              <span>
                <strong>Shape the week</strong>
                <small>Today · 09:30</small>
              </span>
            </div>
            <div className="auth-flow-card auth-flow-card-two">
              <CalendarDaysIcon />
              <span>
                <strong>Design review</strong>
                <small>Tomorrow · 14:00</small>
              </span>
            </div>
            <div className="auth-flow-card auth-flow-card-three">
              <SparklesIcon />
              <span>
                <strong>Make space</strong>
                <small>Later this week</small>
              </span>
            </div>
          </div>

          <div className="auth-concept-art auth-star-art">
            <div className="auth-star-halo" />
            <span className="auth-star-line auth-star-line-one" />
            <span className="auth-star-line auth-star-line-two" />
            <span className="auth-star-line auth-star-line-three" />
            <span className="auth-star-line auth-star-line-four" />
            <span className="auth-star-node auth-star-node-one" />
            <span className="auth-star-node auth-star-node-two" />
            <span className="auth-star-node auth-star-node-three" />
            <span className="auth-star-node auth-star-node-four" />
            <span className="auth-star-node auth-star-node-five" />
            <span className="auth-star-coordinate auth-star-coordinate-one">
              12° 41′
            </span>
            <span className="auth-star-coordinate auth-star-coordinate-two">
              08° 22′
            </span>
          </div>

          <div className="auth-concept-art auth-wayfinder-art">
            <div className="auth-wayfinder-ring auth-wayfinder-ring-one" />
            <div className="auth-wayfinder-ring auth-wayfinder-ring-two" />
            <span className="auth-route-line auth-route-line-one" />
            <span className="auth-route-line auth-route-line-two" />
            <span className="auth-route-line auth-route-line-three" />
            <span className="auth-route-point auth-route-point-start" />
            <span className="auth-route-point auth-route-point-mid" />
            <span className="auth-route-point auth-route-point-end" />
            <span className="auth-wayfinder-north">N</span>
            <span className="auth-wayfinder-bearing">034°</span>
          </div>
        </div>

        <div className="auth-story-copy">
          <p className="auth-kicker">
            <span /> Bring shape to what’s next
          </p>
          <h1 id="auth-story-title">
            See every
            <br />
            next step.
          </h1>
          <p>
            TÆLOS turns scattered tasks into a clear visual rhythm, so your day
            feels considered before it even begins.
          </p>
          <div className="auth-proof">
            <span>
              <RouteIcon /> Flexible timelines
            </span>
            <span>
              <Layers3Icon /> Calm organization
            </span>
          </div>
        </div>

        <footer className="auth-story-foot">
          <span>Plans in motion</span>
          <span>One step at a time</span>
        </footer>
      </section>

      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-card-shell">
          <div className="auth-card">
            <div className="auth-mobile-brand">
              <span className="auth-brand-mark" aria-hidden="true">
                <img src="/taelos-mark.svg" alt="" />
              </span>
              <img
                className="auth-brand-wordmark"
                src="/taelos-wordmark.svg"
                alt="TÆLOS"
              />
            </div>

            <span className="auth-card-eyebrow">
              <ListChecksIcon /> Your workspace
            </span>
            <header>
              <h2 id="auth-title">
                {mode === 'signup' ? 'Start organizing' : 'Welcome back'}
              </h2>
              <p>
                {mode === 'signup'
                  ? 'Create a calm home for everything you want to move forward.'
                  : 'Your plans are right where you left them.'}
              </p>
            </header>

            <div
              className="auth-tabs"
              role="tablist"
              aria-label="Account access"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={mode === 'login' ? 'active' : ''}
                onClick={() => setMode('login')}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={mode === 'signup' ? 'active' : ''}
                onClick={() => setMode('signup')}
              >
                Create account
              </button>
            </div>

            {!configured && (
              <output className="auth-notice">
                Preview mode — connect Supabase to enable account access.
              </output>
            )}

            <form onSubmit={submit}>
              <label>
                <span>Email address</span>
                <div className="auth-input-wrap">
                  <input
                    className="auth-input"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </label>
              <label>
                <span>Password</span>
                <div className="auth-input-wrap">
                  <input
                    className="auth-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      mode === 'signup' ? 'new-password' : 'current-password'
                    }
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={8}
                    placeholder="At least 8 characters"
                    required
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    onClick={() => setShowPassword((current) => !current)}
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
              </label>

              <div className="auth-form-meta">
                <label className="auth-remember">
                  <input type="checkbox" defaultChecked />
                  <span>
                    <CheckIcon />
                  </span>
                  Keep me signed in
                </label>
                {mode === 'login' && (
                  <button type="button">Forgot password?</button>
                )}
              </div>

              {error && (
                <p className="auth-error" role="alert">
                  {error}
                </p>
              )}
              {message && <output className="auth-success">{message}</output>}
              <button
                className="auth-submit"
                type="submit"
                disabled={busy || !configured}
              >
                <span>
                  {busy
                    ? 'Getting things ready…'
                    : mode === 'signup'
                      ? 'Create account'
                      : 'Continue to my tasks'}
                </span>
                {!busy && <ArrowRightIcon />}
              </button>
            </form>

            <div className="auth-divider">
              <span>or continue with</span>
            </div>
            <div className="auth-socials">
              <button
                type="button"
                disabled={busy || !configured}
                onClick={() => void continueWith('google')}
              >
                <span className="auth-google">G</span> Google
              </button>
              <button
                type="button"
                disabled={busy || !configured}
                onClick={() => void continueWith('github')}
              >
                <span className="auth-github">GH</span> GitHub
              </button>
            </div>

            <p className="auth-terms">
              <SparklesIcon /> Make progress visible, one step at a time
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
