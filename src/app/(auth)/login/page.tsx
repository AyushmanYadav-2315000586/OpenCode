'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react';
import { AuthShell } from '@/components/auth/auth-shell';
import { useAuth } from '@/components/providers/auth-provider';

function safeRedirect(value: string | null): string {
  if (!value) return '/dashboard';
  if (!value.startsWith('/') || value.startsWith('//')) return '/dashboard';
  if (value.startsWith('/login') || value.startsWith('/register')) return '/dashboard';
  return value;
}

function LoginForm() {
  const router = useRouter();
  const { refresh } = useAuth();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirect(searchParams.get('redirect'));
  const justRegistered = searchParams.get('registered') === 'true';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || 'Login failed');
        return;
      }

      await refresh();
      router.replace(redirectTo);
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('demo@pulseboard.dev');
    setPassword('demo1234');
    setError('');
  };

  return (
    <Card className='overflow-hidden'>
      <div className='h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400' />
      <CardHeader className='space-y-2 pb-5'>
        <div className='mb-1 inline-flex w-fit items-center gap-1.5 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-2.5 py-1 text-[11px] font-medium text-indigo-200'>
          <Sparkles className='h-3 w-3' /> Welcome back
        </div>
        <CardTitle className='text-2xl'>Sign in to PulseBoard</CardTitle>
        <CardDescription>Pick up right where your team left off.</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className='space-y-4'>
          {justRegistered && !error && (
            <div className='flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3 text-sm text-emerald-300'>
              <CheckCircle2 className='h-4 w-4 flex-shrink-0' />
              Account created. Sign in to continue.
            </div>
          )}

          {error && (
            <div
              role='alert'
              className='flex items-start gap-2 rounded-lg border border-rose-500/25 bg-rose-500/10 p-3 text-sm text-rose-300'
            >
              <AlertCircle className='mt-0.5 h-4 w-4 flex-shrink-0' />
              <span>{error}</span>
            </div>
          )}

          <div className='space-y-2'>
            <Label htmlFor='email'>Email</Label>
            <div className='relative'>
              <Mail className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
              <Input
                id='email'
                type='email'
                autoComplete='email'
                placeholder='you@example.com'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className='pl-9'
              />
            </div>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='password'>Password</Label>
            <div className='relative'>
              <Lock className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
              <Input
                id='password'
                type={showPassword ? 'text' : 'password'}
                autoComplete='current-password'
                placeholder='••••••••'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className='px-9'
              />
              <button
                type='button'
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className='absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground'
              >
                {showPassword ? <EyeOff className='h-4 w-4' /> : <Eye className='h-4 w-4' />}
              </button>
            </div>
          </div>

          <Button type='submit' className='mt-2 w-full' disabled={loading}>
            {loading ? (
              <>
                <Loader2 className='h-4 w-4 animate-spin' />
                Signing in...
              </>
            ) : (
              <>
                Sign in
                <ArrowRight className='h-4 w-4' />
              </>
            )}
          </Button>
        </form>

        <div className='mt-5 rounded-xl border border-dashed border-white/10 bg-white/[0.025] p-3.5'>
          <div className='flex items-center justify-between gap-3'>
            <div>
              <p className='text-xs font-medium text-slate-200'>Try the demo workspace</p>
              <p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
                demo@pulseboard.dev · demo1234
              </p>
            </div>
            <Button type='button' variant='secondary' size='sm' onClick={fillDemo} disabled={loading}>
              Autofill
            </Button>
          </div>
        </div>
      </CardContent>

      <CardFooter className='justify-center border-t border-white/[0.06] bg-white/[0.015] py-4'>
        <p className='text-sm text-muted-foreground'>
          Don&apos;t have an account?{' '}
          <Link href='/register' className='font-medium text-indigo-300 hover:text-indigo-200 hover:underline'>
            Create one
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <AuthShell>
      <Suspense
        fallback={
          <div className='flex h-80 items-center justify-center'>
            <Loader2 className='h-6 w-6 animate-spin text-indigo-300' />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
