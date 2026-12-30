'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Edit3,
  Loader2,
  MessageSquare,
  RefreshCw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { useDeleteItem, useItem, useUpdateItem } from '@/hooks/useItems';
import {
  useAddComment,
  useDeleteComment,
  useItemComments,
} from '@/hooks/useComments';
import { useLabels, useProjects, useUsers } from '@/hooks/useMetadata';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LabelPicker } from '@/components/items/label-picker';
import {
  LabelPill,
  PriorityPill,
  ProjectChip,
  StatusPill,
  TypeIcon,
  TypePill,
} from '@/components/items/item-badges';
import type {
  ItemPriority,
  ItemStatus,
  ItemType,
  UpdateItemInput,
} from '@/lib/validations';
import type { ItemWithRelations } from '@/types';
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
} from '@/lib/constants';
import {
  cn,
  formatDateTime,
  formatRelativeTime,
  isOverdue,
  toDateTimeLocalValue,
} from '@/lib/utils';

const NONE = '__none__';

interface EditFormState {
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

function toEditForm(item: ItemWithRelations): EditFormState {
  return {
    title: item.title,
    description: item.description ?? '',
    status: item.status as ItemStatus,
    priority: item.priority as ItemPriority,
    type: item.type as ItemType,
    assigneeId: item.assigneeId ?? '',
    projectId: item.projectId ?? '',
    dueDate: toDateTimeLocalValue(item.dueDate),
    labelIds: item.labels.map((label) => label.id),
  };
}

function PropertyRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className='space-y-1.5'>
      <p className='text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground'>
        {label}
      </p>
      <div className='text-sm text-slate-200'>{children}</div>
    </div>
  );
}

function ItemDetailSkeleton() {
  return (
    <div className='space-y-6'>
      <Skeleton className='h-8 w-36' />
      <div className='space-y-3'>
        <div className='flex gap-2'>
          <Skeleton className='h-6 w-20 rounded-md' />
          <Skeleton className='h-6 w-20 rounded-md' />
          <Skeleton className='h-6 w-16 rounded-md' />
        </div>
        <Skeleton className='h-9 w-2/3 max-w-xl' />
        <Skeleton className='h-4 w-44' />
      </div>
      <div className='grid gap-6 lg:grid-cols-3'>
        <div className='space-y-6 lg:col-span-2'>
          <Card className='rounded-2xl'>
            <CardContent className='space-y-3 p-6'>
              <Skeleton className='h-4 w-28' />
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-4 w-11/12' />
              <Skeleton className='h-4 w-3/4' />
            </CardContent>
          </Card>
          <Card className='rounded-2xl'>
            <CardContent className='space-y-4 p-6'>
              <Skeleton className='h-4 w-24' />
              <Skeleton className='h-20 w-full' />
              <Skeleton className='h-9 w-32' />
            </CardContent>
          </Card>
        </div>
        <Card className='h-fit rounded-2xl'>
          <CardContent className='space-y-5 p-6'>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className='space-y-2'>
                <Skeleton className='h-3 w-16' />
                <Skeleton className='h-5 w-32' />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ItemErrorState({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  const message = error instanceof Error ? error.message : '';
  const notFound = /not found/i.test(message);

  return (
    <div className='mx-auto flex max-w-md flex-col items-center py-20 text-center'>
      <div className='flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-muted-foreground'>
        {notFound ? (
          <AlertCircle className='h-7 w-7' />
        ) : (
          <AlertTriangle className='h-7 w-7' />
        )}
      </div>
      <h1 className='mt-5 text-xl font-semibold tracking-tight text-foreground'>
        {notFound ? 'Item not found' : "Couldn't load this item"}
      </h1>
      <p className='mt-2 text-sm text-muted-foreground'>
        {notFound
          ? 'It may have been deleted, or the link might be incorrect.'
          : message || 'Something went wrong while loading the item.'}
      </p>
      <div className='mt-6 flex flex-wrap justify-center gap-2'>
        {!notFound && (
          <Button variant='outline' onClick={onRetry}>
            <RefreshCw className='h-4 w-4' />
            Try again
          </Button>
        )}
        <Button asChild>
          <Link href='/dashboard'>
            <ArrowLeft className='h-4 w-4' />
            Back to dashboard
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default function ItemDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { user } = useAuth();

  const [deleting, setDeleting] = useState(false);
  const {
    data: itemData,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useItem(id, !deleting);
  const updateItem = useUpdateItem();
  const deleteItem = useDeleteItem();

  const commentsQuery = useItemComments(id);
  const addComment = useAddComment(id);
  const deleteComment = useDeleteComment(id);

  const { data: labelsData, isLoading: labelsLoading } = useLabels();
  const { data: projectsData, isLoading: projectsLoading } = useProjects();
  const { data: usersData, isLoading: usersLoading } = useUsers();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<EditFormState | null>(null);
  const [actionError, setActionError] = useState('');
  const [savedFlash, setSavedFlash] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    if (!deleteOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deleteItem.isPending) {
        setDeleteOpen(false);
        setDeleteError('');
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [deleteOpen, deleteItem.isPending]);

  useEffect(() => {
    if (!savedFlash) return;
    const timer = setTimeout(() => setSavedFlash(false), 2600);
    return () => clearTimeout(timer);
  }, [savedFlash]);

  if (isLoading) {
    return <ItemDetailSkeleton />;
  }

  if (error || !itemData) {
    return (
      <ItemErrorState
        error={error}
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  const item = itemData.item;
  const isReporter = !!user && item.reporterId === user.id;
  const isAssignee = !!user && item.assigneeId === user.id;
  const canEdit = isReporter || isAssignee;
  const canDelete = isReporter;

  const dueDate = item.dueDate ? new Date(item.dueDate) : null;
  const overdue = isOverdue(dueDate, item.status);

  const comments = commentsQuery.data?.comments ?? [];
  const labels = labelsData?.labels ?? [];
  const projects = projectsData?.projects ?? [];
  const users = usersData?.users ?? [];
  const sortedUsers = [...users].sort((a, b) => {
    if (a.id === user?.id) return -1;
    if (b.id === user?.id) return 1;
    return (a.name || a.email).localeCompare(b.name || b.email);
  });

  const saving = updateItem.isPending;

  const setFormField = <K extends keyof EditFormState>(
    key: K,
    value: EditFormState[K]
  ) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const startEditing = () => {
    setForm(toEditForm(item));
    setActionError('');
    setSavedFlash(false);
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setForm(null);
    setActionError('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setActionError('');

    const title = form.title.trim();
    if (!title) {
      setActionError('Title is required');
      return;
    }

    let dueDateIso: string | null = null;
    if (form.dueDate) {
      const parsed = new Date(form.dueDate);
      if (Number.isNaN(parsed.getTime())) {
        setActionError('Please provide a valid due date');
        return;
      }
      dueDateIso = parsed.toISOString();
    }

    const payload: UpdateItemInput = {
      title,
      description: form.description.trim() ? form.description : null,
      status: form.status,
      priority: form.priority,
      type: form.type,
      assigneeId: form.assigneeId || null,
      projectId: form.projectId || null,
      dueDate: dueDateIso,
      labelIds: form.labelIds,
    };

    try {
      await updateItem.mutateAsync({ id, data: payload });
      setEditing(false);
      setForm(null);
      setSavedFlash(true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save changes');
    }
  };

  const handleQuickStatus = (status: ItemStatus) => {
    if (!canEdit) return;
    setActionError('');
    updateItem.mutate(
      { id, data: { status } },
      {
        onError: (err) => {
          setActionError(
            err instanceof Error ? err.message : 'Failed to update status'
          );
        },
      }
    );
  };

  const handleDelete = async () => {
    setDeleteError('');
    setDeleting(true);
    try {
      await deleteItem.mutateAsync(id);
      router.push('/dashboard');
    } catch (err) {
      setDeleting(false);
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete item');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = commentText.trim();
    if (!content) {
      setCommentError('Write a comment first');
      return;
    }
    setCommentError('');
    try {
      await addComment.mutateAsync(content);
      setCommentText('');
    } catch (err) {
      setCommentError(err instanceof Error ? err.message : 'Failed to post comment');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    setCommentError('');
    try {
      await deleteComment.mutateAsync(commentId);
    } catch (err) {
      setCommentError(
        err instanceof Error ? err.message : 'Failed to delete comment'
      );
    }
  };

  const assigneeInList =
    !form?.assigneeId || sortedUsers.some((u) => u.id === form.assigneeId);
  const projectInList =
    !form?.projectId || projects.some((project) => project.id === form.projectId);

  return (
    <div className='mx-auto max-w-6xl space-y-6'>
      {/* Top bar */}
      <div className='flex items-center justify-between gap-3'>
        <Button variant='ghost' size='sm' asChild className='-ml-2 text-muted-foreground'>
          <Link href='/dashboard'>
            <ArrowLeft className='h-4 w-4' />
            Back to dashboard
          </Link>
        </Button>
        {isFetching && !isLoading && (
          <span className='inline-flex items-center gap-1.5 text-xs text-muted-foreground'>
            <RefreshCw className='h-3 w-3 animate-spin' />
            Syncing…
          </span>
        )}
      </div>

      {/* Item heading */}
      <div className='flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between'>
        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <StatusPill status={item.status} />
            <PriorityPill priority={item.priority} />
            <TypePill type={item.type} />
            {item.project && <ProjectChip project={item.project} />}
            <span className='text-xs text-muted-foreground'>
              Updated {formatRelativeTime(item.updatedAt)}
            </span>
          </div>
          <h1 className='mt-3 break-words text-2xl font-semibold tracking-tight text-foreground sm:text-3xl'>
            {item.title}
          </h1>
          {item.labels.length > 0 && (
            <div className='mt-3 flex flex-wrap gap-1.5'>
              {item.labels.map((label) => (
                <LabelPill key={label.id} label={label} />
              ))}
            </div>
          )}
        </div>

        {!editing && (
          <div className='flex flex-wrap items-center gap-2'>
            {canEdit && (
              <Select
                value={item.status}
                onValueChange={(value) => handleQuickStatus(value as ItemStatus)}
                disabled={saving}
              >
                <SelectTrigger className='h-9 w-[150px]' aria-label='Change status'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {canEdit && (
              <Button variant='outline' size='sm' onClick={startEditing}>
                <Edit3 className='h-4 w-4' />
                Edit
              </Button>
            )}
            {canDelete && (
              <Button
                variant='outline'
                size='sm'
                className='text-rose-300 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200'
                onClick={() => {
                  setDeleteError('');
                  setDeleteOpen(true);
                }}
              >
                <Trash2 className='h-4 w-4' />
                Delete
              </Button>
            )}
          </div>
        )}
      </div>

      {!canEdit && (
        <div className='flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-xs text-muted-foreground'>
          <AlertCircle className='h-3.5 w-3.5 shrink-0' />
          Only the reporter or assignee can edit this item.
        </div>
      )}

      {actionError && (
        <div
          role='alert'
          className='flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3.5 text-sm text-rose-200'
        >
          <AlertTriangle className='mt-0.5 h-4 w-4 shrink-0' />
          <span className='flex-1'>{actionError}</span>
          <button
            type='button'
            onClick={() => setActionError('')}
            aria-label='Dismiss error'
            className='text-rose-300/70 transition-colors hover:text-rose-200'
          >
            <X className='h-4 w-4' />
          </button>
        </div>
      )}

      {savedFlash && (
        <div className='flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-sm text-emerald-200'>
          <CheckCircle2 className='h-4 w-4' />
          Changes saved.
        </div>
      )}

      <div className='grid gap-6 lg:grid-cols-3'>
        {/* Main column */}
        <div className='space-y-6 lg:col-span-2'>
          {editing && form ? (
            <Card className='rounded-2xl'>
              <CardHeader className='flex flex-row items-start justify-between space-y-0'>
                <div>
                  <CardTitle className='text-base'>Edit item</CardTitle>
                  <CardDescription className='mt-1'>
                    Update details and properties, then save your changes.
                  </CardDescription>
                </div>
                <Button
                  variant='ghost'
                  size='iconSm'
                  onClick={cancelEditing}
                  aria-label='Close editor'
                >
                  <X className='h-4 w-4' />
                </Button>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSave} className='space-y-5'>
                  <div className='space-y-2'>
                    <Label htmlFor='edit-title'>Title</Label>
                    <Input
                      id='edit-title'
                      value={form.title}
                      onChange={(e) => setFormField('title', e.target.value)}
                      maxLength={200}
                      required
                      disabled={saving}
                    />
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='edit-description'>Description</Label>
                    <Textarea
                      id='edit-description'
                      value={form.description}
                      onChange={(e) => setFormField('description', e.target.value)}
                      rows={6}
                      maxLength={5000}
                      placeholder='Add details, context, steps to reproduce…'
                      disabled={saving}
                    />
                  </div>

                  <div className='grid gap-4 sm:grid-cols-2'>
                    <div className='space-y-2'>
                      <Label htmlFor='edit-status'>Status</Label>
                      <Select
                        value={form.status}
                        onValueChange={(value) =>
                          setFormField('status', value as ItemStatus)
                        }
                        disabled={saving}
                      >
                        <SelectTrigger id='edit-status'>
                          <SelectValue />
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
                      <Label htmlFor='edit-priority'>Priority</Label>
                      <Select
                        value={form.priority}
                        onValueChange={(value) =>
                          setFormField('priority', value as ItemPriority)
                        }
                        disabled={saving}
                      >
                        <SelectTrigger id='edit-priority'>
                          <SelectValue />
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

                    <div className='space-y-2'>
                      <Label htmlFor='edit-type'>Type</Label>
                      <Select
                        value={form.type}
                        onValueChange={(value) =>
                          setFormField('type', value as ItemType)
                        }
                        disabled={saving}
                      >
                        <SelectTrigger id='edit-type'>
                          <SelectValue />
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
                      <div className='flex items-center justify-between'>
                        <Label htmlFor='edit-due-date'>Due date</Label>
                        {form.dueDate && (
                          <button
                            type='button'
                            onClick={() => setFormField('dueDate', '')}
                            className='text-[11px] font-medium text-indigo-300 hover:text-indigo-200'
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <Input
                        id='edit-due-date'
                        type='datetime-local'
                        value={form.dueDate}
                        onChange={(e) => setFormField('dueDate', e.target.value)}
                        disabled={saving}
                      />
                    </div>

                    <div className='space-y-2'>
                      <Label htmlFor='edit-assignee'>Assignee</Label>
                      <Select
                        value={form.assigneeId || NONE}
                        onValueChange={(value) =>
                          setFormField('assigneeId', value === NONE ? '' : value)
                        }
                        disabled={saving || usersLoading}
                      >
                        <SelectTrigger id='edit-assignee'>
                          <SelectValue placeholder='Unassigned' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NONE}>Unassigned</SelectItem>
                          {form.assigneeId && !assigneeInList && (
                            <SelectItem value={form.assigneeId}>
                              {item.assignee?.name || item.assignee?.email || 'Current assignee'}
                            </SelectItem>
                          )}
                          {sortedUsers.map((member) => (
                            <SelectItem key={member.id} value={member.id}>
                              {member.name || member.email}
                              {member.id === user?.id ? ' (you)' : ''}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className='space-y-2'>
                      <Label htmlFor='edit-project'>Project</Label>
                      <Select
                        value={form.projectId || NONE}
                        onValueChange={(value) =>
                          setFormField('projectId', value === NONE ? '' : value)
                        }
                        disabled={saving || projectsLoading}
                      >
                        <SelectTrigger id='edit-project'>
                          <SelectValue placeholder='No project' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NONE}>No project</SelectItem>
                          {form.projectId && !projectInList && (
                            <SelectItem value={form.projectId}>
                              {item.project
                                ? `${item.project.key} · ${item.project.name}`
                                : 'Current project'}
                            </SelectItem>
                          )}
                          {projects.map((project) => (
                            <SelectItem key={project.id} value={project.id}>
                              {project.key} · {project.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <Label>Labels</Label>
                    <LabelPicker
                      labels={labels}
                      selected={form.labelIds}
                      onChange={(ids) => setFormField('labelIds', ids)}
                      loading={labelsLoading}
                      disabled={saving}
                    />
                  </div>

                  <div className='flex justify-end gap-2 border-t border-white/[0.06] pt-4'>
                    <Button
                      type='button'
                      variant='outline'
                      onClick={cancelEditing}
                      disabled={saving}
                    >
                      Cancel
                    </Button>
                    <Button type='submit' disabled={saving}>
                      {saving && <Loader2 className='h-4 w-4 animate-spin' />}
                      {saving ? 'Saving…' : 'Save changes'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Card className='rounded-2xl'>
              <CardHeader>
                <CardTitle className='text-base'>Description</CardTitle>
              </CardHeader>
              <CardContent>
                {item.description ? (
                  <p className='whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-300'>
                    {item.description}
                  </p>
                ) : (
                  <p className='text-sm italic text-muted-foreground'>
                    No description provided.
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Comments */}
          <Card className='rounded-2xl'>
            <CardHeader className='pb-4'>
              <CardTitle className='flex items-center gap-2 text-base'>
                <MessageSquare className='h-4 w-4 text-indigo-300' />
                Comments
                <span className='rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground'>
                  {comments.length}
                </span>
              </CardTitle>
              <CardDescription>
                Discuss context, decisions, and next steps.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {commentsQuery.isLoading ? (
                <div className='space-y-5'>
                  {[0, 1].map((i) => (
                    <div key={i} className='flex gap-3'>
                      <Skeleton className='h-8 w-8 rounded-full' />
                      <div className='flex-1 space-y-2'>
                        <Skeleton className='h-3 w-32' />
                        <Skeleton className='h-14 w-full' />
                      </div>
                    </div>
                  ))}
                </div>
              ) : commentsQuery.isError ? (
                <div className='rounded-xl border border-rose-500/25 bg-rose-500/10 p-3.5 text-sm text-rose-200'>
                  Couldn&apos;t load comments.{' '}
                  <button
                    type='button'
                    onClick={() => {
                      void commentsQuery.refetch();
                    }}
                    className='font-medium underline underline-offset-2'
                  >
                    Retry
                  </button>
                </div>
              ) : comments.length === 0 ? (
                <div className='rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-8 text-center'>
                  <MessageSquare className='mx-auto h-7 w-7 text-muted-foreground/60' />
                  <p className='mt-2 text-sm font-medium text-slate-200'>
                    No comments yet
                  </p>
                  <p className='mt-1 text-xs text-muted-foreground'>
                    Be the first to add context or ask a question.
                  </p>
                </div>
              ) : (
                <ul className='divide-y divide-white/[0.06]'>
                  {comments.map((comment) => {
                    const canDeleteComment =
                      !!user &&
                      (comment.authorId === user.id || item.reporterId === user.id);
                    return (
                      <li key={comment.id} className='flex gap-3 py-4 first:pt-0'>
                        <Avatar
                          fallback={comment.author.name || comment.author.email}
                          src={comment.author.avatarUrl || undefined}
                          size='sm'
                          className='mt-0.5'
                        />
                        <div className='min-w-0 flex-1'>
                          <div className='flex flex-wrap items-center gap-x-2 gap-y-0.5'>
                            <span className='text-sm font-medium text-slate-100'>
                              {comment.author.name || comment.author.email}
                            </span>
                            <span
                              className='text-[11px] text-muted-foreground'
                              title={formatDateTime(comment.createdAt)}
                            >
                              {formatRelativeTime(comment.createdAt)}
                            </span>
                            {canDeleteComment && (
                              <button
                                type='button'
                                onClick={() => handleDeleteComment(comment.id)}
                                disabled={deleteComment.isPending}
                                className='ml-auto rounded-md p-1 text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-40'
                                aria-label='Delete comment'
                                title='Delete comment'
                              >
                                <Trash2 className='h-3.5 w-3.5' />
                              </button>
                            )}
                          </div>
                          <p className='mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-300'>
                            {comment.content}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              <form
                onSubmit={handleAddComment}
                className='mt-4 space-y-2 border-t border-white/[0.06] pt-4'
              >
                {commentError && (
                  <p role='alert' className='text-xs text-rose-300'>
                    {commentError}
                  </p>
                )}
                <Textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder='Write a comment…'
                  aria-label='New comment'
                  rows={3}
                  maxLength={5000}
                  disabled={addComment.isPending}
                />
                <div className='flex items-center justify-between gap-2'>
                  <span className='text-[11px] text-muted-foreground'>
                    {commentText.length}/5000
                  </span>
                  <Button
                    type='submit'
                    size='sm'
                    disabled={addComment.isPending || !commentText.trim()}
                  >
                    {addComment.isPending ? (
                      <Loader2 className='h-3.5 w-3.5 animate-spin' />
                    ) : (
                      <Send className='h-3.5 w-3.5' />
                    )}
                    Post comment
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className='space-y-6'>
          <Card className='h-fit rounded-2xl'>
            <CardHeader>
              <CardTitle className='text-base'>Properties</CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <PropertyRow label='Status'>
                <StatusPill status={item.status} />
              </PropertyRow>
              <PropertyRow label='Priority'>
                <PriorityPill priority={item.priority} />
              </PropertyRow>
              <PropertyRow label='Type'>
                <TypePill type={item.type} />
              </PropertyRow>

              <Separator />

              <PropertyRow label='Assignee'>
                {item.assignee ? (
                  <span className='flex items-center gap-2'>
                    <Avatar
                      fallback={item.assignee.name || item.assignee.email}
                      src={item.assignee.avatarUrl || undefined}
                      size='sm'
                      className='h-6 w-6 text-[10px]'
                    />
                    <span className='truncate'>
                      {item.assignee.name || item.assignee.email}
                    </span>
                  </span>
                ) : (
                  <span className='text-muted-foreground'>Unassigned</span>
                )}
              </PropertyRow>

              <PropertyRow label='Reporter'>
                <span className='flex items-center gap-2'>
                  <Avatar
                    fallback={item.reporter.name || item.reporter.email}
                    src={item.reporter.avatarUrl || undefined}
                    size='sm'
                    className='h-6 w-6 text-[10px]'
                  />
                  <span className='truncate'>
                    {item.reporter.name || item.reporter.email}
                  </span>
                </span>
              </PropertyRow>

              <PropertyRow label='Project'>
                {item.project ? (
                  <ProjectChip project={item.project} className='text-xs' />
                ) : (
                  <span className='text-muted-foreground'>No project</span>
                )}
              </PropertyRow>

              <PropertyRow label='Due date'>
                {dueDate ? (
                  <span
                    className={cn(
                      'flex items-center gap-1.5',
                      overdue && 'text-rose-300'
                    )}
                  >
                    <Clock className='h-3.5 w-3.5 shrink-0' />
                    <span>
                      {formatDateTime(dueDate)}
                      <span className='block text-[11px] text-muted-foreground'>
                        {overdue ? 'Overdue · ' : ''}
                        {formatRelativeTime(dueDate)}
                      </span>
                    </span>
                  </span>
                ) : (
                  <span className='text-muted-foreground'>Not set</span>
                )}
              </PropertyRow>

              <Separator />

              <PropertyRow label='Created'>
                <span className='text-sm text-slate-300'>
                  {formatDateTime(item.createdAt)}
                </span>
              </PropertyRow>
              <PropertyRow label='Last updated'>
                <span className='text-sm text-slate-300'>
                  {formatDateTime(item.updatedAt)}
                </span>
              </PropertyRow>
            </CardContent>
          </Card>

          <div className='flex items-center gap-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-xs text-muted-foreground'>
            <TypeIcon type={item.type} className='h-4 w-4 shrink-0' />
            <span>
              {isReporter
                ? 'You reported this item, so you can edit or delete it.'
                : isAssignee
                  ? 'You are assigned to this item, so you can edit it.'
                  : 'You have read access to this item.'}
            </span>
          </div>
        </div>
      </div>

      {/* Delete confirmation */}
      {deleteOpen && (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center p-4'
          role='dialog'
          aria-modal='true'
          aria-labelledby='delete-item-title'
        >
          <div
            className='absolute inset-0 bg-black/60 backdrop-blur-sm'
            onClick={() => {
              if (!deleteItem.isPending) {
                setDeleteOpen(false);
                setDeleteError('');
              }
            }}
          />
          <Card className='relative w-full max-w-md animate-scale-in rounded-2xl border-white/10 bg-card/95'>
            <CardHeader>
              <div className='mb-1 flex h-10 w-10 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-300'>
                <Trash2 className='h-5 w-5' />
              </div>
              <CardTitle id='delete-item-title'>Delete this item?</CardTitle>
              <CardDescription>
                This permanently deletes{' '}
                <span className='font-medium text-slate-200'>{item.title}</span>{' '}
                and its comments. This action can&apos;t be undone.
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              {deleteError && (
                <p
                  role='alert'
                  className='rounded-lg border border-rose-500/25 bg-rose-500/10 p-2.5 text-xs text-rose-200'
                >
                  {deleteError}
                </p>
              )}
              <div className='flex justify-end gap-2'>
                <Button
                  variant='outline'
                  onClick={() => {
                    setDeleteOpen(false);
                    setDeleteError('');
                  }}
                  disabled={deleteItem.isPending}
                >
                  Cancel
                </Button>
                <Button
                  variant='destructive'
                  onClick={handleDelete}
                  disabled={deleteItem.isPending}
                >
                  {deleteItem.isPending ? (
                    <>
                      <Loader2 className='h-4 w-4 animate-spin' />
                      Deleting…
                    </>
                  ) : (
                    <>
                      <Trash2 className='h-4 w-4' />
                      Delete item
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
