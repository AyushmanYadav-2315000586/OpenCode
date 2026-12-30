'use client';

import { Suspense, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  FolderKanban,
  Loader2,
  Plus,
  Tag,
  UserRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LabelPicker } from '@/components/items/label-picker';
import { useCreateItem } from '@/hooks/useItems';
import { useLabels, useProjects, useUsers } from '@/hooks/useMetadata';
import { useAuth } from '@/components/providers/auth-provider';
import type {
  CreateItemInput,
  ItemPriority,
  ItemStatus,
  ItemType,
} from '@/lib/validations';
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
} from '@/lib/constants';

const NONE = '__none__';
const TYPE_VALUES = TYPE_OPTIONS.map((option) => option.value);

function resolveType(raw: string | null): ItemType {
  return raw && (TYPE_VALUES as string[]).includes(raw)
    ? (raw as ItemType)
    : 'ISSUE';
}

interface FormState {
  title: string;
  description: string;
  status: ItemStatus;
  priority: ItemPriority;
  type: ItemType;
  assigneeId: string;
  projectId: string;
  dueDate: string;
  labelIds: string[];
}

function NewItemSkeleton() {
  return (
    <div className='space-y-6'>
      <div className='flex items-center gap-4'>
        <Skeleton className='h-9 w-9 rounded-lg' />
        <div className='space-y-2'>
          <Skeleton className='h-8 w-40' />
          <Skeleton className='h-4 w-72 max-w-full' />
        </div>
      </div>
      <div className='grid gap-6 lg:grid-cols-3'>
        <Skeleton className='h-96 rounded-2xl lg:col-span-2' />
        <Skeleton className='h-96 rounded-2xl' />
      </div>
    </div>
  );
}

function NewItemForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [form, setForm] = useState<FormState>(() => ({
    title: '',
    description: '',
    status: 'BACKLOG',
    priority: 'MEDIUM',
    type: resolveType(searchParams.get('type')),
    assigneeId: '',
    projectId: '',
    dueDate: '',
    labelIds: [],
  }));
  const [error, setError] = useState('');

  const createItem = useCreateItem();
  const { data: usersData, isLoading: usersLoading } = useUsers();
  const { data: projectsData, isLoading: projectsLoading } = useProjects();
  const { data: labelsData, isLoading: labelsLoading } = useLabels();

  const users = useMemo(() => {
    const list = usersData?.users ?? [];
    return [...list].sort((a, b) => {
      if (a.id === user?.id) return -1;
      if (b.id === user?.id) return 1;
      return (a.name || a.email).localeCompare(b.name || b.email);
    });
  }, [usersData, user?.id]);

  const projects = projectsData?.projects ?? [];
  const labels = labelsData?.labels ?? [];
  const pending = createItem.isPending;

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const title = form.title.trim();
    if (!title) {
      setError('Title is required');
      return;
    }

    let dueDate: string | undefined;
    if (form.dueDate) {
      const parsed = new Date(form.dueDate);
      if (Number.isNaN(parsed.getTime())) {
        setError('Please provide a valid due date');
        return;
      }
      dueDate = parsed.toISOString();
    }

    const payload: CreateItemInput = {
      title,
      description: form.description.trim() ? form.description : undefined,
      status: form.status,
      priority: form.priority,
      type: form.type,
      assigneeId: form.assigneeId || undefined,
      projectId: form.projectId || undefined,
      dueDate,
      labelIds: form.labelIds.length > 0 ? form.labelIds : undefined,
    };

    try {
      const result = await createItem.mutateAsync(payload);
      router.push(`/dashboard/items/${result.item.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create item');
    }
  };

  return (
    <div className='mx-auto max-w-5xl space-y-6'>
      <div className='flex items-center gap-4'>
        <Button variant='ghost' size='icon' asChild className='shrink-0'>
          <Link href='/dashboard' aria-label='Back to dashboard'>
            <ArrowLeft className='h-4 w-4' />
          </Link>
        </Button>
        <div>
          <p className='text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-300'>
            Create
          </p>
          <h1 className='mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl'>
            New item
          </h1>
          <p className='mt-1 text-sm text-muted-foreground'>
            Capture an issue, bug, feature, task, or release for your workspace.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className='grid gap-6 lg:grid-cols-3'>
        {error && (
          <div
            role='alert'
            className='flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3.5 text-sm text-rose-200 lg:col-span-3'
          >
            <AlertCircle className='mt-0.5 h-4 w-4 shrink-0' />
            <span>{error}</span>
          </div>
        )}

        <div className='space-y-6 lg:col-span-2'>
          <Card className='rounded-2xl'>
            <CardHeader>
              <CardTitle className='text-base'>Details</CardTitle>
              <CardDescription>
                Give the item a clear title and enough context to act on it.
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-5'>
              <div className='space-y-2'>
                <Label htmlFor='title'>
                  Title <span className='text-rose-300'>*</span>
                </Label>
                <Input
                  id='title'
                  placeholder='e.g. Fix command palette focus on Safari'
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  required
                  maxLength={200}
                  autoFocus
                  autoComplete='off'
                  disabled={pending}
                />
              </div>

              <div className='space-y-2'>
                <Label htmlFor='description'>Description</Label>
                <Textarea
                  id='description'
                  placeholder='Add details, context, steps to reproduce, acceptance criteria…'
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  rows={8}
                  maxLength={5000}
                  disabled={pending}
                />
                <p className='text-right text-[11px] text-muted-foreground'>
                  {form.description.length}/5000
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className='rounded-2xl'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-base'>
                <Tag className='h-4 w-4 text-indigo-300' />
                Labels
              </CardTitle>
              <CardDescription>Pick any labels that help categorize this item.</CardDescription>
            </CardHeader>
            <CardContent>
              <LabelPicker
                labels={labels}
                selected={form.labelIds}
                onChange={(ids) => setField('labelIds', ids)}
                loading={labelsLoading}
                disabled={pending}
              />
            </CardContent>
          </Card>
        </div>

        <div className='space-y-6'>
          <Card className='rounded-2xl'>
            <CardHeader>
              <CardTitle className='text-base'>Properties</CardTitle>
              <CardDescription>Status, ownership, and scheduling.</CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid grid-cols-2 gap-3'>
                <div className='space-y-2'>
                  <Label htmlFor='status'>Status</Label>
                  <Select
                    value={form.status}
                    onValueChange={(value) =>
                      setField('status', value as ItemStatus)
                    }
                    disabled={pending}
                  >
                    <SelectTrigger id='status' aria-label='Status'>
                      <SelectValue placeholder='Select status' />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='priority'>Priority</Label>
                  <Select
                    value={form.priority}
                    onValueChange={(value) =>
                      setField('priority', value as ItemPriority)
                    }
                    disabled={pending}
                  >
                    <SelectTrigger id='priority' aria-label='Priority'>
                      <SelectValue placeholder='Select priority' />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITY_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='type'>Type</Label>
                <Select
                  value={form.type}
                  onValueChange={(value) => setField('type', value as ItemType)}
                  disabled={pending}
                >
                  <SelectTrigger id='type' aria-label='Type'>
                    <SelectValue placeholder='Select type' />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='assigneeId' className='flex items-center gap-1.5'>
                  <UserRound className='h-3.5 w-3.5 text-muted-foreground' />
                  Assignee
                </Label>
                <Select
                  value={form.assigneeId || NONE}
                  onValueChange={(value) =>
                    setField('assigneeId', value === NONE ? '' : value)
                  }
                  disabled={pending || usersLoading}
                >
                  <SelectTrigger id='assigneeId' aria-label='Assignee'>
                    <SelectValue
                      placeholder={usersLoading ? 'Loading people…' : 'Unassigned'}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>Unassigned</SelectItem>
                    {users.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.name || member.email}
                        {member.id === user?.id ? ' (you)' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='projectId' className='flex items-center gap-1.5'>
                  <FolderKanban className='h-3.5 w-3.5 text-muted-foreground' />
                  Project
                </Label>
                <Select
                  value={form.projectId || NONE}
                  onValueChange={(value) =>
                    setField('projectId', value === NONE ? '' : value)
                  }
                  disabled={pending || projectsLoading}
                >
                  <SelectTrigger id='projectId' aria-label='Project'>
                    <SelectValue
                      placeholder={projectsLoading ? 'Loading projects…' : 'No project'}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>No project</SelectItem>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.key} · {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-2'>
                <div className='flex items-center justify-between'>
                  <Label htmlFor='dueDate' className='flex items-center gap-1.5'>
                    <CalendarClock className='h-3.5 w-3.5 text-muted-foreground' />
                    Due date
                  </Label>
                  {form.dueDate && (
                    <button
                      type='button'
                      onClick={() => setField('dueDate', '')}
                      className='text-[11px] font-medium text-indigo-300 hover:text-indigo-200'
                    >
                      Clear
                    </button>
                  )}
                </div>
                <Input
                  id='dueDate'
                  type='datetime-local'
                  value={form.dueDate}
                  onChange={(e) => setField('dueDate', e.target.value)}
                  disabled={pending}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end lg:col-span-3'>
          <Button type='button' variant='outline' asChild>
            <Link href='/dashboard'>Cancel</Link>
          </Button>
          <Button type='submit' disabled={pending} className='min-w-36'>
            {pending ? (
              <>
                <Loader2 className='h-4 w-4 animate-spin' />
                Creating…
              </>
            ) : (
              <>
                <Plus className='h-4 w-4' />
                Create item
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function NewItemPage() {
  return (
    <Suspense fallback={<NewItemSkeleton />}>
      <NewItemForm />
    </Suspense>
  );
}
