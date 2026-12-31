'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Loader2, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import {
  ApiError,
  clearSession,
  meRequest,
  normalizeUser,
  saveSession,
  setAuthToken,
} from '@/lib/api';
import { useStore } from '@/store';

type CallbackStatus = 'loading' | 'success' | 'error';

export default function OAuthCallbackPage() {
  const startedRef = useRef(false);
  const [status, setStatus] = useState<CallbackStatus>('loading');
  const [message, setMessage] = useState('Completing your sign-in...');

  useEffect(() => {
    // React Strict Mode runs effects twice in development; only process the token once.
    if (startedRef.current) return;
    startedRef.current = true;

    const hash = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash;
    const params = new URLSearchParams(hash);
    const token = params.get('token');
    const oauthError = params.get('error');

    // Strip the token from the address bar/history as soon as it has been read.
    window.history.replaceState({}, '', '/auth/callback');

    if (oauthError) {
      setStatus('error');
      setMessage(oauthError);
      return;
    }

    if (!token) {
      setStatus('error');
      setMessage('This sign-in link is invalid or has expired. Please try signing in again.');
      return;
    }

    (async () => {
      try {
        setAuthToken(token);
        const res = await meRequest();
        const user = normalizeUser(res.user);
        saveSession(token, user);
        useStore.getState().setUser(user);
        setStatus('success');
        setMessage('Signed in! Redirecting to your dashboard...');
        window.location.replace('/dashboard');
      } catch (err) {
        clearSession();
        setStatus('error');
        setMessage(
          err instanceof ApiError
            ? err.message
            : 'We could not complete your sign-in. Please try again.'
        );
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center justify-center space-x-2 mb-8">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-emerald-500 rounded-xl flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-slate-900">TestForge AI</span>
        </Link>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {status === 'error' ? 'Sign-in failed' : 'Signing you in'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              role={status === 'error' ? 'alert' : 'status'}
              aria-live="polite"
              className={
                status === 'error'
                  ? 'flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600'
                  : status === 'success'
                    ? 'flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700'
                    : 'flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600'
              }
            >
              {status === 'error' ? (
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              ) : status === 'success' ? (
                <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
              ) : (
                <Loader2 className="w-4 h-4 mt-0.5 flex-shrink-0 animate-spin" />
              )}
              <span>{message}</span>
            </div>

            {(status === 'error' || status === 'loading') && (
              <p className="text-center text-sm text-slate-500">
                <Link href="/login" className="text-indigo-600 hover:text-indigo-700 font-medium">
                  Back to sign in
                </Link>
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
