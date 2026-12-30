import { z } from 'zod';

export const itemStatuses = ['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE', 'CANCELLED'] as const;
export const itemPriorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;
export const itemTypes = ['ISSUE', 'BUG', 'FEATURE', 'TASK', 'RELEASE'] as const;

export type ItemStatus = (typeof itemStatuses)[number];
export type ItemPriority = (typeof itemPriorities)[number];
export type ItemType = (typeof itemTypes)[number];

const dateStringSchema = z
  .string()
  .refine(
    (value) =>
      /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})?)?$/.test(value) &&
      !Number.isNaN(Date.parse(value)),
    'Invalid date'
  );

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address').max(254),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters'),
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(100, 'Name must be at most 100 characters')
    .optional()
    .or(z.literal('').transform(() => undefined)),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address').max(254),
  password: z.string().min(1, 'Password is required').max(128),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name must be at most 100 characters'),
});

export const createItemSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title must be at most 200 characters'),
  description: z
    .string()
    .max(5000, 'Description must be at most 5000 characters')
    .optional()
    .nullable(),
  status: z.enum(itemStatuses).optional(),
  priority: z.enum(itemPriorities).optional(),
  type: z.enum(itemTypes).optional(),
  assigneeId: z.string().min(1).max(64).optional().nullable(),
  projectId: z.string().min(1).max(64).optional().nullable(),
  dueDate: dateStringSchema.optional().nullable(),
  labelIds: z.array(z.string().min(1).max(64)).max(20).optional(),
});

export const updateItemSchema = createItemSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'At least one field is required'
);

export const itemFiltersSchema = z.object({
  status: z.enum(itemStatuses).optional(),
  priority: z.enum(itemPriorities).optional(),
  type: z.enum(itemTypes).optional(),
  assigneeId: z.string().min(1).max(64).optional(),
  projectId: z.string().min(1).max(64).optional(),
  filter: z.enum(['all', 'mine', 'team', 'reported']).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().positive().max(10000).default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export const commentSchema = z.object({
  content: z.string().trim().min(1, 'Comment cannot be empty').max(5000, 'Comment is too long'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateItemInput = z.infer<typeof createItemSchema>;
export type UpdateItemInput = z.infer<typeof updateItemSchema>;
export type ItemFilters = z.infer<typeof itemFiltersSchema>;
export type CommentInput = z.infer<typeof commentSchema>;

export type StatusCount = {
  status: string;
  count: number;
};

export type PriorityCount = {
  priority: string;
  count: number;
};
