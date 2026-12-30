'use client';

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  Keyboard,
  Loader2,
  LogOut,
  Mail,
  Moon,
  ShieldCheck,
  Tag,
  UserRound,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { useCommandPalette } from '@/hooks/useCommandPalette';
import { useLabels, useProjects } from '@/hooks/useMetadata';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate, pluralize } from '@/lib/utils';

const THEME_SWATCHES = ['#070b14', '#0d1424', '#6366f1', '#34d399', '#f43f5e'];

export default function SettingsPage() {
  const { user, refresh, signOut } = useAuth();
  const { openShortcuts } = useCommandPalette();

  const { data: projectsData, isLoading: projectsLoading } = useProjects();
  const { data: labelsData, isLoading: labelsLoading } = useLabels();

  const [name, setName] = useState(user?.name ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 3200);
    return () => clearTimeout(timer);
  }, [saved]);

  const projects = projectsData?.projects ?? [];
  const labels = labelsData?.labels ?? [];
  const displayName = user?.name || user?.email || 'User';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaved(false);

    const trimmed = name.trim();
    if (!trimmed) {
      setError('Name is required');
      return;
    }
    if (trimmed === (user?.name ?? '')) {
      setSaved(true);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        details?: { path: string; message: string }[];
      };
      if (!res.ok) {
        const detail = Array.isArray(data.details) && data.details.length > 0
          ? `: ${data.details.map((d) => d.message).join(', ')}`
          : '';
        throw new Error((data.error || 'Failed to update profile') + detail);
      }
      await refresh();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className='mx-auto max-w-5xl space-y-6'>
      <div>
        <p className='text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-300'>
          Account
        </p>
        <h1 className='mt-1.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl'>
          Profile &amp; settings
        </h1>
        <p className='mt-1.5 text-sm text-muted-foreground'>
          Manage your identity, review the workspace, and control your session.
        </p>
      </div>

      <div className='grid gap-6 lg:grid-cols-3'>
        {/* Left column */}
        <div className='space-y-6 lg:col-span-2'>
          <Card className='rounded-2xl'>
            <CardHeader>
              <CardTitle className='text-base'>Profile</CardTitle>
              <CardDescription>
                This is how you appear on items, comments, and activity.
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-6'>
              <div className='flex items-center gap-4'>
                <Avatar
                  fallback={displayName}
                  src={user?.avatarUrl || undefined}
                  size='xl'
                />
                <div className='min-w-0'>
                  <p className='truncate text-lg font-semibold tracking-tight text-foreground'>
                    {displayName}
                  </p>
                  <p className='truncate text-sm text-muted-foreground'>
                    {user?.email}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSave} className='space-y-4'>
                {error && (
                  <div
                    role='alert'
                    className='flex items-start gap-2 rounded-lg border border-rose-500/25 bg-rose-500/10 p-3 text-sm text-rose-200'
                  >
                    <AlertCircle className='mt-0.5 h-4 w-4 shrink-0' />
                    <span>{error}</span>
                  </div>
                )}
                {saved && !error && (
                  <div className='flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3 text-sm text-emerald-200'>
                    <CheckCircle2 className='h-4 w-4 shrink-0' />
                    Profile updated.
                  </div>
                )}

                <div className='grid gap-4 sm:grid-cols-2'>
                  <div className='space-y-2'>
                    <Label htmlFor='profile-name'>Display name</Label>
                    <div className='relative'>
                      <UserRound className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
                      <Input
                        id='profile-name'
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder='Your name'
                        maxLength={100}
                        autoComplete='name'
                        disabled={saving}
                        className='pl-9'
                      />
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='profile-email'>Email</Label>
                    <div className='relative'>
                      <Mail className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
                      <Input
                        id='profile-email'
                        value={user?.email ?? ''}
                        readOnly
                        disabled
                        className='pl-9'
                      />
                    </div>
                    <p className='text-[11px] text-muted-foreground'>
                      Email is used to sign in and can&apos;t be changed here.
                    </p>
                  </div>
                </div>

                <div className='flex justify-end'>
                  <Button type='submit' disabled={saving}>
                    {saving && <Loader2 className='h-4 w-4 animate-spin' />}
                    {saving ? 'Saving…' : 'Save profile'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className='rounded-2xl'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-base'>
                <FolderKanban className='h-4 w-4 text-indigo-300' />
                Workspace
              </CardTitle>
              <CardDescription>
                Projects and labels shared by everyone signed in to this workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-5'>
              <div>
                <p className='text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground'>
                  Projects
                </p>
                {projectsLoading ? (
                  <div className='mt-2.5 flex flex-wrap gap-2'>
                    <Skeleton className='h-9 w-36 rounded-xl' />
                    <Skeleton className='h-9 w-36 rounded-xl' />
                  </div>
                ) : projects.length === 0 ? (
                  <p className='mt-2 text-sm text-muted-foreground'>
                    No projects yet.
                  </p>
                ) : (
                  <div className='mt-2.5 flex flex-wrap gap-2'>
                    {projects.map((project) => (
                      <span
                        key={project.id}
                        className='inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-xs'
                      >
                        <span
                          className='h-2 w-2 shrink-0 rounded-full'
                          style={{ backgroundColor: project.color }}
                        />
                        <span className='font-medium text-slate-100'>
                          {project.key}
                        </span>
                        <span className='text-muted-foreground'>
                          {project.name}
                        </span>
                        <span className='rounded bg-white/[0.05] px-1.5 py-0.5 text-[10px] tabular-nums text-muted-foreground'>
                          {project._count.items}{' '}
                          {pluralize(project._count.items, 'item')}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              <div>
                <p className='flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground'>
                  <Tag className='h-3 w-3' />
                  Labels
                </p>
                {labelsLoading ? (
                  <div className='mt-2.5 flex flex-wrap gap-2'>
                    {[0, 1, 2, 3].map((i) => (
                      <Skeleton key={i} className='h-8 w-20 rounded-full' />
                    ))}
                  </div>
                ) : labels.length === 0 ? (
                  <p className='mt-2 text-sm text-muted-foreground'>
                    No labels yet.
                  </p>
                ) : (
                  <div className='mt-2.5 flex flex-wrap gap-2'>
                    {labels.map((label) => (
                      <span
                        key={label.id}
                        className='inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium'
                        style={{
                          borderColor: label.color + '45',
                          backgroundColor: label.color + '14',
                          color: label.color,
                        }}
                      >
                        {label.name}
                        <span className='rounded bg-black/20 px-1.5 py-px text-[10px] tabular-nums opacity-80'>
                          {label._count.items}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className='space-y-6'>
          <Card className='rounded-2xl'>
            <CardHeader>
              <CardTitle className='text-base'>Account</CardTitle>
              <CardDescription>Session details for this browser.</CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex items-start gap-3'>
                <Mail className='mt-0.5 h-4 w-4 shrink-0 text-muted-foreground' />
                <div className='min-w-0'>
                  <p className='text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground'>
                    Email
                  </p>
                  <p className='truncate text-sm text-slate-200'>{user?.email}</p>
                </div>
              </div>
              <div className='flex items-start gap-3'>
                <CalendarDays className='mt-0.5 h-4 w-4 shrink-0 text-muted-foreground' />
                <div>
                  <p className='text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground'>
                    Member since
                  </p>
                  <p className='text-sm text-slate-200'>
                    {user?.createdAt ? formatDate(user.createdAt) : '—'}
                  </p>
                </div>
              </div>
              <div className='flex items-start gap-3'>
                <ShieldCheck className='mt-0.5 h-4 w-4 shrink-0 text-muted-foreground' />
                <div>
                  <p className='text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground'>
                    Session
                  </p>
                  <p className='text-sm text-slate-200'>
                    30-day encrypted cookie
                  </p>
                </div>
              </div>

              <Separator />

              <Button
                variant='outline'
                className='w-full text-rose-300 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200'
                onClick={() => {
                  setLoggingOut(true);
                  void signOut();
                }}
                disabled={loggingOut}
              >
                {loggingOut ? (
                  <Loader2 className='h-4 w-4 animate-spin' />
                ) : (
                  <LogOut className='h-4 w-4' />
                )}
                {loggingOut ? 'Signing out…' : 'Sign out'}
              </Button>
            </CardContent>
          </Card>

          <Card className='rounded-2xl'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-base'>
                <Moon className='h-4 w-4 text-indigo-300' />
                Appearance
              </CardTitle>
              <CardDescription>
                PulseBoard is tuned for low-light focus with a deep slate canvas and
                indigo accents.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3'>
                <div>
                  <p className='text-sm font-medium text-slate-100'>Dark-first</p>
                  <p className='text-[11px] text-muted-foreground'>
                    Default and only theme
                  </p>
                </div>
                <div className='flex items-center gap-1.5'>
                  {THEME_SWATCHES.map((color) => (
                    <span
                      key={color}
                      className='h-5 w-5 rounded-full border border-white/15 shadow-inner'
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='rounded-2xl'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-base'>
                <Keyboard className='h-4 w-4 text-indigo-300' />
                Keyboard shortcuts
              </CardTitle>
              <CardDescription>
                Move faster with the command palette, quick create, and instant
                navigation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant='outline' size='sm' className='w-full' onClick={openShortcuts}>
                <Keyboard className='h-4 w-4' />
                View shortcuts
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
